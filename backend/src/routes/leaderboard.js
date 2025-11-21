import express from 'express';
import { pool } from '../db/connection.js';

const router = express.Router();

// GET /api/v1/leaderboard/:type
router.get('/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    if (!['overall', 'daily', 'speed', 'streak'].includes(type)) {
      return res.status(400).json({ error: 'Invalid leaderboard type' });
    }

    let leaderboard = [];

    switch (type) {
      case 'overall':
        const overallResult = await pool.query(
          'SELECT * FROM leaderboard_overall LIMIT $1',
          [limit]
        );
        leaderboard = overallResult.rows.map((row) => ({
          rank: row.rank,
          name: row.name,
          company: row.company || 'Unknown',
          score: row.score,
          longest_streak: row.longest_streak,
          completed_at: row.completed_at,
        }));
        break;

      case 'daily':
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const dailyResult = await pool.query(
          `SELECT
             p.name,
             p.company,
             g.score,
             g.longest_streak,
             g.completed_at,
             ROW_NUMBER() OVER (ORDER BY g.score DESC, g.completed_at ASC) as rank
           FROM games g
           JOIN players p ON g.player_id = p.id
           WHERE g.is_valid = true AND g.completed_at >= $1
           ORDER BY g.score DESC
           LIMIT $2`,
          [today, limit]
        );

        leaderboard = dailyResult.rows.map((row) => ({
          rank: row.rank,
          name: row.name,
          company: row.company || 'Unknown',
          score: row.score,
          longest_streak: row.longest_streak,
          completed_at: row.completed_at,
        }));
        break;

      case 'speed':
        // Fastest players with perfect score
        const speedResult = await pool.query(
          `SELECT
             p.name,
             p.company,
             g.score,
             g.total_time_seconds,
             g.longest_streak,
             g.completed_at,
             ROW_NUMBER() OVER (ORDER BY g.total_time_seconds ASC) as rank
           FROM games g
           JOIN players p ON g.player_id = p.id
           WHERE g.is_valid = true AND g.questions_correct = 12
           ORDER BY g.total_time_seconds ASC
           LIMIT $1`,
          [limit]
        );

        leaderboard = speedResult.rows.map((row) => ({
          rank: row.rank,
          name: row.name,
          company: row.company || 'Unknown',
          score: row.score,
          longest_streak: row.longest_streak,
          completed_at: row.completed_at,
          time_seconds: row.total_time_seconds,
        }));
        break;

      case 'streak':
        // Longest streaks
        const streakResult = await pool.query(
          `SELECT
             p.name,
             p.company,
             g.score,
             g.longest_streak,
             g.completed_at,
             ROW_NUMBER() OVER (ORDER BY g.longest_streak DESC, g.score DESC) as rank
           FROM games g
           JOIN players p ON g.player_id = p.id
           WHERE g.is_valid = true
           ORDER BY g.longest_streak DESC, g.score DESC
           LIMIT $1`,
          [limit]
        );

        leaderboard = streakResult.rows.map((row) => ({
          rank: row.rank,
          name: row.name,
          company: row.company || 'Unknown',
          score: row.score,
          longest_streak: row.longest_streak,
          completed_at: row.completed_at,
        }));
        break;
    }

    res.json({
      leaderboard,
      last_updated: new Date().toISOString(),
      total_players: leaderboard.length,
    });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// GET /api/v1/leaderboard/stream (Server-Sent Events)
router.get('/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  // Send initial leaderboard
  const sendLeaderboard = async () => {
    try {
      const result = await pool.query('SELECT * FROM leaderboard_overall LIMIT 10');
      const leaderboard = result.rows.map((row) => ({
        rank: row.rank,
        name: row.name,
        company: row.company || 'Unknown',
        score: row.score,
        longest_streak: row.longest_streak,
        completed_at: row.completed_at,
      }));

      res.write(
        `data: ${JSON.stringify({ leaderboard, timestamp: new Date().toISOString() })}\n\n`
      );
    } catch (error) {
      console.error('Stream error:', error);
    }
  };

  sendLeaderboard();

  // Send updates every 10 seconds
  const interval = setInterval(sendLeaderboard, 10000);

  req.on('close', () => {
    clearInterval(interval);
  });
});

export default router;
