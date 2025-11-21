import express from 'express';
import { pool } from '../db/connection.js';
import { validatePlayerInput } from '../utils/validation.js';
import { checkRateLimit } from '../utils/rateLimit.js';
import { generateGameQuestions, sanitizeQuestion } from '../utils/randomization.js';
import { calculateScore, calculateTotalTime, formatTime } from '../utils/scoring.js';

const router = express.Router();

// In-memory game state (in production, use Redis)
const activeGames = new Map();

// POST /api/v1/game/start
router.post('/start', async (req, res) => {
  try {
    const { name, email, company } = req.body;

    // Validate input
    const validation = validatePlayerInput({ name, email, company });
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    // Check rate limit
    const ipAddress = req.ip || req.connection.remoteAddress;
    const rateLimitCheck = await checkRateLimit(email, ipAddress);
    if (rateLimitCheck.limited) {
      return res.status(429).json({ error: rateLimitCheck.reason });
    }

    // Create or get player
    let player = await pool.query('SELECT * FROM players WHERE email = $1', [email]);

    if (player.rows.length === 0) {
      player = await pool.query(
        `INSERT INTO players (name, email, company)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [name.trim(), email.trim(), company?.trim() || null]
      );
    } else {
      // Update player info
      player = await pool.query(
        `UPDATE players
         SET name = $1, company = $2, last_played_at = CURRENT_TIMESTAMP
         WHERE email = $3
         RETURNING *`,
        [name.trim(), company?.trim() || null, email.trim()]
      );
    }

    const playerId = player.rows[0].id;

    // Get all questions
    const allQuestions = await pool.query('SELECT * FROM questions');

    // Get user history (last 20 questions played)
    const history = await pool.query(
      `SELECT DISTINCT jsonb_array_elements_text(questions_shown) as question_id
       FROM games
       WHERE player_id = $1
       ORDER BY completed_at DESC
       LIMIT 5`,
      [playerId]
    );

    const userHistory = history.rows.map((row) => row.question_id);

    // Generate 12 questions
    const gameQuestions = generateGameQuestions(
      allQuestions.rows.map((q) => ({
        ...q,
        answers: JSON.parse(q.answers),
      })),
      userHistory
    );

    // Create game ID
    const gameId = crypto.randomUUID();

    // Store game state
    activeGames.set(gameId, {
      game_id: gameId,
      player_id: playerId,
      questions: gameQuestions,
      answers: [],
      current_score: 0,
      current_streak: 0,
      longest_streak: 0,
      started_at: new Date(),
    });

    // Return sanitized questions (without correct answers)
    const sanitizedQuestions = gameQuestions.map((q, index) =>
      sanitizeQuestion({ ...q, position: index + 1 })
    );

    res.json({
      game_id: gameId,
      player_id: playerId,
      questions: sanitizedQuestions,
      warning: validation.warning,
    });
  } catch (error) {
    console.error('Start game error:', error);
    res.status(500).json({ error: 'Failed to start game' });
  }
});

// POST /api/v1/game/answer
router.post('/answer', async (req, res) => {
  try {
    const { game_id, question_id, answer_id, time_remaining } = req.body;

    if (!game_id || !question_id || !answer_id || time_remaining === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const gameState = activeGames.get(game_id);
    if (!gameState) {
      return res.status(404).json({ error: 'Game not found or expired' });
    }

    // Find the question
    const question = gameState.questions.find((q) => q.id === question_id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Check if answer is correct
    const correctAnswer = question.answers.find((a) => a.correct);
    const isCorrect = answer_id === correctAnswer.id;

    // Calculate score
    const scoreResult = calculateScore(
      question,
      time_remaining,
      gameState.current_streak,
      isCorrect
    );

    // Update game state
    gameState.current_score += scoreResult.pointsEarned;
    gameState.current_streak = scoreResult.newStreak;
    gameState.longest_streak = Math.max(gameState.longest_streak, scoreResult.newStreak);

    gameState.answers.push({
      question_id,
      answer_id,
      correct: isCorrect,
      time_remaining,
      points_earned: scoreResult.pointsEarned,
    });

    // Update question statistics
    await pool.query(
      `UPDATE questions
       SET times_shown = times_shown + 1,
           times_correct = times_correct + $1
       WHERE id = $2`,
      [isCorrect ? 1 : 0, question_id]
    );

    res.json({
      correct: isCorrect,
      points_earned: scoreResult.pointsEarned,
      breakdown: scoreResult.breakdown,
      explanation: question.explanation,
      correct_answer_id: correctAnswer.id,
      current_score: gameState.current_score,
      current_streak: gameState.current_streak,
    });
  } catch (error) {
    console.error('Submit answer error:', error);
    res.status(500).json({ error: 'Failed to submit answer' });
  }
});

// POST /api/v1/game/complete
router.post('/complete', async (req, res) => {
  try {
    const { game_id } = req.body;

    if (!game_id) {
      return res.status(400).json({ error: 'Game ID required' });
    }

    const gameState = activeGames.get(game_id);
    if (!gameState) {
      return res.status(404).json({ error: 'Game not found' });
    }

    // Calculate final stats
    const questionsCorrect = gameState.answers.filter((a) => a.correct).length;
    const surpriseCorrect = gameState.answers.filter((a) => {
      const q = gameState.questions.find((q) => q.id === a.question_id);
      return q && q.difficulty === 'surprise' && a.correct;
    }).length;

    const totalTimeSeconds = calculateTotalTime(gameState.answers, gameState.questions);

    // Save game to database
    const game = await pool.query(
      `INSERT INTO games (player_id, score, questions_correct, longest_streak, surprise_correct, total_time_seconds, questions_shown, answers_given)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        gameState.player_id,
        gameState.current_score,
        questionsCorrect,
        gameState.longest_streak,
        surpriseCorrect,
        totalTimeSeconds,
        JSON.stringify(gameState.questions.map((q) => q.id)),
        JSON.stringify(gameState.answers),
      ]
    );

    // Update player stats
    await pool.query(
      `UPDATE players
       SET total_games = total_games + 1,
           best_score = GREATEST(best_score, $1),
           last_played_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [gameState.current_score, gameState.player_id]
    );

    // Refresh leaderboard
    await pool.query('SELECT refresh_leaderboard()');

    // Get player's rank
    const rankQuery = await pool.query(
      `SELECT rank, name, company, score
       FROM leaderboard_overall
       WHERE email = (SELECT email FROM players WHERE id = $1)`,
      [gameState.player_id]
    );

    const rank = rankQuery.rows[0]?.rank || null;

    // Get total players
    const totalQuery = await pool.query('SELECT COUNT(*) as count FROM games WHERE is_valid = true');
    const totalPlayers = parseInt(totalQuery.rows[0].count);

    // Clean up game state
    activeGames.delete(game_id);

    // Broadcast leaderboard update via Socket.io
    const io = req.app.get('io');
    io.emit('leaderboard_update', { updated: true });

    res.json({
      final_score: gameState.current_score,
      rank: rank || totalPlayers,
      total_players: totalPlayers,
      performance: {
        questions_correct: questionsCorrect,
        total_questions: 12,
        longest_streak: gameState.longest_streak,
        surprise_correct: surpriseCorrect,
        total_time: formatTime(totalTimeSeconds),
      },
      leaderboard_position: {
        overall: rank,
        daily: null, // TODO: Implement daily leaderboard
      },
      is_top_10: rank && rank <= 10,
    });
  } catch (error) {
    console.error('Complete game error:', error);
    res.status(500).json({ error: 'Failed to complete game' });
  }
});

export default router;
