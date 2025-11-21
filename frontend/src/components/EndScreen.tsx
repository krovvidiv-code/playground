import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';

export default function EndScreen() {
  const { gameComplete, resetGame, playerName } = useGameStore();

  if (!gameComplete) return null;

  const { final_score, rank, total_players, performance, is_top_10 } = gameComplete;

  const getRankMessage = () => {
    if (rank === 1) return "🏆 You're #1! Champion!";
    if (is_top_10) return `🏆 You're #${rank} on the leaderboard!`;
    if (rank <= 25) return `So close! You're #${rank}`;
    const percentile = Math.round(((total_players - rank) / total_players) * 100);
    return `You scored better than ${percentile}% of players!`;
  };

  return (
    <div className="elegant-shadow-lg bg-white rounded-3xl p-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        {/* Title */}
        <motion.h1
          className="text-5xl font-serif text-brand-dark mb-4"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          Game Complete, {playerName}!
        </motion.h1>

        {/* Final Score */}
        <motion.div
          className="my-12"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 150 }}
        >
          <div className="text-3xl text-gray-600 mb-2">FINAL SCORE</div>
          <div className="text-9xl font-bold text-brand-dark mb-4">
            {final_score.toLocaleString()}
          </div>

          {/* Rank Message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className={`text-3xl font-bold ${is_top_10 ? 'text-yellow-600' : 'text-brand-olive'}`}
          >
            {getRankMessage()}
          </motion.div>
        </motion.div>

        {/* Performance Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-2 gap-6 max-w-2xl mx-auto mb-12"
        >
          <div className="p-6 bg-brand-cream rounded-xl">
            <div className="text-5xl font-bold text-brand-dark">
              {performance.questions_correct}/{performance.total_questions}
            </div>
            <div className="text-lg text-gray-600 mt-2">Questions Correct</div>
          </div>

          <div className="p-6 bg-brand-cream rounded-xl">
            <div className="text-5xl font-bold text-brand-dark">{performance.longest_streak}</div>
            <div className="text-lg text-gray-600 mt-2">Longest Streak</div>
          </div>

          <div className="p-6 bg-brand-cream rounded-xl">
            <div className="text-5xl font-bold text-brand-dark">
              {performance.surprise_correct}/4
            </div>
            <div className="text-lg text-gray-600 mt-2">Surprise Questions</div>
          </div>

          <div className="p-6 bg-brand-cream rounded-xl">
            <div className="text-5xl font-bold text-brand-dark">{performance.total_time}</div>
            <div className="text-lg text-gray-600 mt-2">Total Time</div>
          </div>
        </motion.div>

        {/* Perfect Score Badge */}
        {performance.questions_correct === performance.total_questions && (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.8, type: 'spring' }}
            className="mb-8 p-6 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-xl text-white"
          >
            <div className="text-4xl font-bold">🎯 PERFECT SCORE! 🎯</div>
            <div className="text-xl mt-2">You answered every question correctly!</div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="flex gap-4 justify-center"
        >
          <motion.button
            onClick={resetGame}
            className="px-12 py-6 text-2xl font-bold text-brand-dark bg-brand-lime rounded-xl hover:bg-brand-lime/90 transition-all elegant-shadow"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Play Again
          </motion.button>

          <motion.button
            onClick={() => window.open('https://resolve.ai/demo', '_blank')}
            className="px-12 py-6 text-2xl font-bold text-white bg-brand-olive rounded-xl hover:bg-brand-olive/90 transition-all elegant-shadow"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Book a Demo
          </motion.button>
        </motion.div>

        {/* QR Code placeholder */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-8 p-6 bg-gray-50 rounded-xl"
        >
          <p className="text-lg text-gray-600 mb-2">Scan to book a demo on your phone:</p>
          <div className="w-48 h-48 mx-auto bg-white border-4 border-gray-300 rounded-xl flex items-center justify-center">
            <span className="text-gray-400">[QR Code]</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
