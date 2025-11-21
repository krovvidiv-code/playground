import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';

export default function FeedbackOverlay() {
  const lastAnswerResponse = useGameStore((state) => state.lastAnswerResponse);

  if (!lastAnswerResponse) return null;

  const { correct, breakdown, explanation } = lastAnswerResponse;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        className={`max-w-2xl mx-4 p-12 rounded-3xl elegant-shadow-lg ${
          correct ? 'bg-green-50 border-4 border-green-500' : 'bg-red-50 border-4 border-red-500'
        }`}
      >
        {/* Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
          className="text-center mb-6"
        >
          {correct ? (
            <span className="text-9xl">✓</span>
          ) : (
            <span className="text-9xl">✗</span>
          )}
        </motion.div>

        {/* Title */}
        <h3 className={`text-5xl font-bold text-center mb-6 ${correct ? 'text-green-700' : 'text-red-700'}`}>
          {correct ? 'Correct!' : 'Not quite!'}
        </h3>

        {/* Score breakdown */}
        {correct && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-6 space-y-2"
          >
            <div className="text-4xl font-bold text-green-700">
              +{breakdown.base_points + breakdown.time_bonus} points
            </div>

            {breakdown.time_bonus > 0 && (
              <div className="text-2xl text-green-600">
                ⚡ Speed bonus! +{breakdown.time_bonus}
              </div>
            )}

            {breakdown.multiplier > 1 && (
              <div className="text-2xl text-orange-500">
                🔥 {breakdown.streak} in a row! {breakdown.multiplier}× multiplier
              </div>
            )}

            <div className="text-3xl font-bold text-brand-dark mt-4">
              Total: +{lastAnswerResponse.points_earned} points
            </div>
          </motion.div>
        )}

        {/* Explanation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className={`text-center text-xl p-6 rounded-xl ${
            correct ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900'
          }`}
        >
          {explanation}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
