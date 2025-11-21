-- Drop tables if they exist
DROP TABLE IF EXISTS games CASCADE;
DROP TABLE IF EXISTS players CASCADE;
DROP TABLE IF EXISTS questions CASCADE;
DROP MATERIALIZED VIEW IF EXISTS leaderboard_overall;

-- Players table
CREATE TABLE players (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_played_at TIMESTAMP,
    total_games INTEGER DEFAULT 0,
    best_score INTEGER DEFAULT 0,
    CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

CREATE INDEX idx_players_email ON players(email);
CREATE INDEX idx_players_last_played ON players(last_played_at);

-- Questions table
CREATE TABLE questions (
    id VARCHAR(50) PRIMARY KEY,
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard', 'expert', 'surprise')),
    category VARCHAR(50) NOT NULL,
    question_text TEXT NOT NULL,
    answers JSONB NOT NULL,
    explanation TEXT NOT NULL,
    timer_seconds INTEGER NOT NULL CHECK (timer_seconds IN (10, 12, 15, 20)),
    times_shown INTEGER DEFAULT 0,
    times_correct INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_questions_difficulty ON questions(difficulty);

-- Games table
CREATE TABLE games (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id UUID REFERENCES players(id) ON DELETE CASCADE,
    score INTEGER NOT NULL,
    questions_correct INTEGER NOT NULL CHECK (questions_correct >= 0 AND questions_correct <= 12),
    longest_streak INTEGER NOT NULL DEFAULT 0,
    surprise_correct INTEGER NOT NULL CHECK (surprise_correct >= 0 AND surprise_correct <= 4),
    total_time_seconds INTEGER NOT NULL,
    questions_shown JSONB NOT NULL,
    answers_given JSONB,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_valid BOOLEAN DEFAULT true,
    CONSTRAINT score_positive CHECK (score >= 0)
);

CREATE INDEX idx_games_player ON games(player_id);
CREATE INDEX idx_games_score ON games(score DESC);
CREATE INDEX idx_games_completed ON games(completed_at DESC);
CREATE INDEX idx_games_valid ON games(is_valid) WHERE is_valid = true;
CREATE INDEX idx_games_leaderboard ON games(score DESC, completed_at ASC) WHERE is_valid = true;

-- Leaderboard materialized view
CREATE MATERIALIZED VIEW leaderboard_overall AS
SELECT
    p.name,
    p.email,
    p.company,
    g.score,
    g.longest_streak,
    g.completed_at,
    ROW_NUMBER() OVER (ORDER BY g.score DESC, g.completed_at ASC) as rank
FROM games g
JOIN players p ON g.player_id = p.id
WHERE g.is_valid = true
ORDER BY g.score DESC
LIMIT 100;

CREATE UNIQUE INDEX idx_leaderboard_overall_rank ON leaderboard_overall(rank);

-- Function to refresh leaderboard
CREATE OR REPLACE FUNCTION refresh_leaderboard()
RETURNS void AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY leaderboard_overall;
END;
$$ LANGUAGE plpgsql;
