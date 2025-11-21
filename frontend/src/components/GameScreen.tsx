import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { gameApi } from '../api/client';
import Timer from './Timer';
import FeedbackOverlay from './FeedbackOverlay';

export default function GameScreen() {
  const {
    gameId,
    currentQuestionIndex,
    questions,
    currentScore,
    currentStreak,
    showingFeedback,
    submitAnswer,
    nextQuestion,
    setGameComplete,
  } = useGameStore();

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  useEffect(() => {
    if (currentQuestion) {
      setTimeRemaining(currentQuestion.timer_seconds);
      setSelectedAnswer(null);
      setIsSubmitting(false);
    }
  }, [currentQuestionIndex, currentQuestion]);

  const handleAnswerSelect = async (answerId: string) => {
    if (selectedAnswer || showingFeedback || isSubmitting) return;

    setSelectedAnswer(answerId);
    setIsSubmitting(true);

    try {
      const response = await gameApi.submitAnswer(
        gameId!,
        currentQuestion.id,
        answerId,
        timeRemaining
      );

      const answerRecord = {
        question_id: currentQuestion.id,
        answer_id: answerId,
        correct: response.correct,
        time_remaining: timeRemaining,
        points_earned: response.points_earned,
      };

      submitAnswer(response, answerRecord);

      // Auto-advance after 2 seconds
      setTimeout(async () => {
        if (isLastQuestion) {
          // Complete the game
          const completeResponse = await gameApi.completeGame(gameId!);
          setGameComplete(completeResponse);
        } else {
          nextQuestion();
        }
      }, 2000);
    } catch (error) {
      console.error('Failed to submit answer:', error);
      setIsSubmitting(false);
    }
  };

  const handleTimerExpire = () => {
    if (!selectedAnswer && !showingFeedback) {
      // Auto-select a wrong answer when time expires
      handleAnswerSelect(currentQuestion.answers[0].id);
    }
  };

  if (!currentQuestion) return null;

  const difficultyColors = {
    easy: 'border-difficulty-easy',
    medium: 'border-difficulty-medium',
    hard: 'border-difficulty-hard',
    expert: 'border-difficulty-expert',
    surprise: 'border-difficulty-surprise',
  };

  const isSurprise = currentQuestion.difficulty === 'surprise';

  return (
    <div className={`elegant-shadow-lg bg-white rounded-3xl p-8 border-4 ${difficultyColors[currentQuestion.difficulty]}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-6">
          <span className="text-2xl font-semibold text-gray-600">
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
          {currentStreak >= 2 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-2xl font-bold text-orange-500"
            >
              🔥 {currentStreak} in a row!
            </motion.span>
          )}
        </div>

        <div className="text-right">
          <div className="text-4xl font-bold text-brand-dark">{currentScore.toLocaleString()}</div>
          <div className="text-sm text-gray-500">points</div>
        </div>
      </div>

      {/* Surprise indicator */}
      {isSurprise && !showingFeedback && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 p-4 bg-gradient-to-r from-purple-500 to-yellow-500 rounded-xl text-white text-center"
        >
          <div className="text-3xl font-bold">🎲 SURPRISE ROUND! 🎲</div>
        </motion.div>
      )}

      {/* Timer and Question */}
      <div className="mb-12">
        <div className="flex justify-center mb-8">
          <Timer
            duration={currentQuestion.timer_seconds}
            isActive={!showingFeedback}
            onExpire={handleTimerExpire}
            onTick={setTimeRemaining}
          />
        </div>

        <h2 className="text-5xl font-serif text-brand-dark text-center leading-tight mb-2">
          {currentQuestion.question}
        </h2>
      </div>

      {/* Answers */}
      <div className="space-y-4">
        {currentQuestion.answers.map((answer, index) => {
          const letters = ['A', 'B', 'C', 'D'];
          const isSelected = selectedAnswer === answer.id;
          const isCorrect = answer.correct;
          const showCorrect = showingFeedback && isCorrect;
          const showIncorrect = showingFeedback && isSelected && !isCorrect;

          return (
            <motion.button
              key={answer.id}
              onClick={() => handleAnswerSelect(answer.id)}
              disabled={showingFeedback || isSubmitting}
              className={`answer-button w-full p-6 rounded-xl text-left flex items-center gap-4 text-2xl font-medium transition-all ${
                showCorrect
                  ? 'bg-green-500 text-white border-2 border-green-600'
                  : showIncorrect
                  ? 'bg-red-500 text-white border-2 border-red-600'
                  : isSelected
                  ? 'bg-brand-olive text-white border-2 border-brand-olive'
                  : 'bg-gray-50 hover:bg-gray-100 border-2 border-gray-200 hover:border-brand-olive'
              } disabled:cursor-not-allowed`}
              whileHover={!showingFeedback ? { scale: 1.01 } : {}}
              whileTap={!showingFeedback ? { scale: 0.99 } : {}}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <span className="flex-shrink-0 w-12 h-12 rounded-full bg-brand-dark text-white flex items-center justify-center font-bold text-xl">
                {letters[index]}
              </span>
              <span className="flex-1">{answer.text}</span>
              {showCorrect && <span className="text-3xl">✓</span>}
              {showIncorrect && <span className="text-3xl">✗</span>}
            </motion.button>
          );
        })}
      </div>

      {/* Progress dots */}
      <div className="flex justify-center gap-2 mt-8">
        {questions.map((_, index) => (
          <div
            key={index}
            className={`w-3 h-3 rounded-full transition-all ${
              index < currentQuestionIndex
                ? 'bg-brand-olive'
                : index === currentQuestionIndex
                ? 'bg-brand-lime w-4 h-4'
                : 'bg-gray-300'
            }`}
          />
        ))}
      </div>

      {/* Feedback Overlay */}
      <AnimatePresence>
        {showingFeedback && <FeedbackOverlay />}
      </AnimatePresence>
    </div>
  );
}
