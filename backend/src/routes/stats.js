import express from 'express';
import { pool } from '../db/connection.js';

const router = express.Router();

// GET /api/v1/stats
router.get('/', async (req, res) => {
  try {
    // Total games
    const totalGamesResult = await pool.query(
      'SELECT COUNT(*) as count FROM games WHERE is_valid = true'
    );
    const totalGames = parseInt(totalGamesResult.rows[0].count);

    // Total unique players
    const totalPlayersResult = await pool.query('SELECT COUNT(*) as count FROM players');
    const totalPlayers = parseInt(totalPlayersResult.rows[0].count);

    // Average score
    const avgScoreResult = await pool.query(
      'SELECT AVG(score) as avg FROM games WHERE is_valid = true'
    );
    const avgScore = Math.round(parseFloat(avgScoreResult.rows[0].avg) || 0);

    // Current leader
    const leaderResult = await pool.query(
      `SELECT p.name, g.score
       FROM games g
       JOIN players p ON g.player_id = p.id
       WHERE g.is_valid = true
       ORDER BY g.score DESC, g.completed_at ASC
       LIMIT 1`
    );

    const currentLeader = leaderResult.rows[0]
      ? {
          name: leaderResult.rows[0].name,
          score: leaderResult.rows[0].score,
        }
      : null;

    // Games today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const gamesTodayResult = await pool.query(
      'SELECT COUNT(*) as count FROM games WHERE is_valid = true AND completed_at >= $1',
      [today]
    );
    const gamesToday = parseInt(gamesTodayResult.rows[0].count);

    res.json({
      total_games: totalGames,
      total_players: totalPlayers,
      avg_score: avgScore,
      current_leader: currentLeader,
      games_today: gamesToday,
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// GET /api/v1/stats/questions
router.get('/questions', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         id,
         difficulty,
         category,
         times_shown,
         times_correct,
         CASE
           WHEN times_shown > 0 THEN ROUND((times_correct::numeric / times_shown::numeric) * 100, 2)
           ELSE 0
         END as correct_percentage
       FROM questions
       ORDER BY times_shown DESC`
    );

    res.json({
      questions: result.rows,
    });
  } catch (error) {
    console.error('Question stats error:', error);
    res.status(500).json({ error: 'Failed to fetch question stats' });
  }
});

// GET /api/v1/stats/companies
router.get('/companies', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         p.company,
         COUNT(DISTINCT p.id) as player_count,
         COUNT(g.id) as total_games,
         AVG(g.score) as avg_score,
         MAX(g.score) as best_score
       FROM players p
       LEFT JOIN games g ON p.id = g.player_id AND g.is_valid = true
       WHERE p.company IS NOT NULL AND p.company != ''
       GROUP BY p.company
       HAVING COUNT(DISTINCT p.id) >= 3
       ORDER BY AVG(g.score) DESC
       LIMIT 20`
    );

    const companies = result.rows.map((row) => ({
      company: row.company,
      player_count: parseInt(row.player_count),
      total_games: parseInt(row.total_games),
      avg_score: Math.round(parseFloat(row.avg_score) || 0),
      best_score: parseInt(row.best_score) || 0,
    }));

    res.json({ companies });
  } catch (error) {
    console.error('Company stats error:', error);
    res.status(500).json({ error: 'Failed to fetch company stats' });
  }
});

export default router;
