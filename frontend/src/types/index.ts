export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert' | 'surprise';
export type Category = 'ai_agents' | 'production_systems' | 'ai_production' | 'technical' | 'surprise';
export type GameScreen = 'welcome' | 'game' | 'feedback' | 'end';

export interface Answer {
  id: string;
  text: string;
  correct: boolean;
}

export interface Question {
  id: string;
  difficulty: Difficulty;
  category: Category;
  question: string;
  answers: Answer[];
  explanation: string;
  timer_seconds: number;
  position?: number;
}

export interface AnswerRecord {
  question_id: string;
  answer_id: string;
  correct: boolean;
  time_remaining: number;
  points_earned: number;
}

export interface ScoreBreakdown {
  base_points: number;
  time_bonus: number;
  multiplier: number;
  streak: number;
}

export interface AnswerResponse {
  correct: boolean;
  points_earned: number;
  breakdown: ScoreBreakdown;
  explanation: string;
  correct_answer_id: string;
  current_score: number;
  current_streak: number;
}

export interface GameStartResponse {
  game_id: string;
  player_id: string;
  questions: Question[];
}

export interface Performance {
  questions_correct: number;
  total_questions: number;
  longest_streak: number;
  surprise_correct: number;
  total_time: string;
}

export interface LeaderboardPosition {
  overall: number | null;
  daily: number | null;
}

export interface GameCompleteResponse {
  final_score: number;
  rank: number;
  total_players: number;
  performance: Performance;
  leaderboard_position: LeaderboardPosition;
  is_top_10: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  company: string;
  score: number;
  longest_streak: number;
  completed_at: string;
  is_current_player?: boolean;
}

export interface GameStats {
  total_games: number;
  total_players: number;
  avg_score: number;
  current_leader: {
    name: string;
    score: number;
  };
  games_today: number;
}
