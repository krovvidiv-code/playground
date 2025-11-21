import axios from 'axios';
import type {
  GameStartResponse,
  AnswerResponse,
  GameCompleteResponse,
  LeaderboardEntry,
  GameStats,
} from '../types';

const API_BASE_URL = '/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const gameApi = {
  startGame: async (name: string, email: string, company: string): Promise<GameStartResponse> => {
    const response = await apiClient.post('/game/start', { name, email, company });
    return response.data;
  },

  submitAnswer: async (
    gameId: string,
    questionId: string,
    answerId: string,
    timeRemaining: number
  ): Promise<AnswerResponse> => {
    const response = await apiClient.post('/game/answer', {
      game_id: gameId,
      question_id: questionId,
      answer_id: answerId,
      time_remaining: timeRemaining,
    });
    return response.data;
  },

  completeGame: async (gameId: string): Promise<GameCompleteResponse> => {
    const response = await apiClient.post('/game/complete', { game_id: gameId });
    return response.data;
  },

  getLeaderboard: async (
    type: 'overall' | 'daily' | 'speed' | 'streak' = 'overall',
    limit: number = 10
  ): Promise<LeaderboardEntry[]> => {
    const response = await apiClient.get(`/leaderboard/${type}`, { params: { limit } });
    return response.data.leaderboard;
  },

  getStats: async (): Promise<GameStats> => {
    const response = await apiClient.get('/stats');
    return response.data;
  },
};
