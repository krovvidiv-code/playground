import { create } from 'zustand';
import type {
  GameScreen,
  Question,
  AnswerRecord,
  AnswerResponse,
  GameCompleteResponse,
  LeaderboardEntry,
} from '../types';

interface GameState {
  // Player info
  playerId: string | null;
  playerName: string;
  playerEmail: string;
  playerCompany: string;

  // Game state
  gameId: string | null;
  currentScreen: GameScreen;
  currentQuestionIndex: number;
  questions: Question[];
  answers: AnswerRecord[];

  // Score tracking
  currentScore: number;
  currentStreak: number;
  longestStreak: number;

  // UI state
  isLoading: boolean;
  showingFeedback: boolean;
  lastAnswerResponse: AnswerResponse | null;
  gameComplete: GameCompleteResponse | null;

  // Leaderboard
  leaderboard: LeaderboardEntry[];

  // Actions
  setPlayerInfo: (name: string, email: string, company: string) => void;
  setGameData: (gameId: string, playerId: string, questions: Question[]) => void;
  setCurrentScreen: (screen: GameScreen) => void;
  nextQuestion: () => void;
  submitAnswer: (response: AnswerResponse, answerRecord: AnswerRecord) => void;
  setGameComplete: (response: GameCompleteResponse) => void;
  setLeaderboard: (entries: LeaderboardEntry[]) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  // Initial state
  playerId: null,
  playerName: '',
  playerEmail: '',
  playerCompany: '',

  gameId: null,
  currentScreen: 'welcome',
  currentQuestionIndex: 0,
  questions: [],
  answers: [],

  currentScore: 0,
  currentStreak: 0,
  longestStreak: 0,

  isLoading: false,
  showingFeedback: false,
  lastAnswerResponse: null,
  gameComplete: null,

  leaderboard: [],

  // Actions
  setPlayerInfo: (name, email, company) =>
    set({ playerName: name, playerEmail: email, playerCompany: company }),

  setGameData: (gameId, playerId, questions) =>
    set({
      gameId,
      playerId,
      questions,
      currentScreen: 'game',
      currentQuestionIndex: 0,
      currentScore: 0,
      currentStreak: 0,
      longestStreak: 0,
      answers: [],
    }),

  setCurrentScreen: (screen) => set({ currentScreen: screen }),

  nextQuestion: () => {
    const { currentQuestionIndex, questions } = get();
    if (currentQuestionIndex < questions.length - 1) {
      set({
        currentQuestionIndex: currentQuestionIndex + 1,
        showingFeedback: false,
        lastAnswerResponse: null,
      });
    }
  },

  submitAnswer: (response, answerRecord) => {
    const { currentStreak, longestStreak, answers } = get();
    const newLongestStreak = Math.max(longestStreak, response.current_streak);

    set({
      currentScore: response.current_score,
      currentStreak: response.current_streak,
      longestStreak: newLongestStreak,
      showingFeedback: true,
      lastAnswerResponse: response,
      answers: [...answers, answerRecord],
    });
  },

  setGameComplete: (response) => set({ gameComplete: response, currentScreen: 'end' }),

  setLeaderboard: (entries) => set({ leaderboard: entries }),

  resetGame: () =>
    set({
      gameId: null,
      currentScreen: 'welcome',
      currentQuestionIndex: 0,
      questions: [],
      answers: [],
      currentScore: 0,
      currentStreak: 0,
      showingFeedback: false,
      lastAnswerResponse: null,
      gameComplete: null,
    }),
}));
