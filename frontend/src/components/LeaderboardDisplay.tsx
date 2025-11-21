import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore';

export default function LeaderboardDisplay() {
  const { leaderboard, playerEmail } = useGameStore();

  return (
    <div className="h-screen flex flex-col p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-4xl font-serif text-brand-dark text-center mb-2">
          🏆 Leaderboard
        </h2>
        <p className="text-center text-sm text-gray-500">Updates every 10 seconds</p>
      </div>

      {/* Leaderboard List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="popLayout">
          {leaderboard.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-gray-400 mt-12"
            >
              <p className="text-xl">No players yet!</p>
              <p className="text-sm mt-2">Be the first to play</p>
            </motion.div>
          ) : (
            leaderboard.map((entry, index) => {
              const isCurrentPlayer = entry.is_current_player;
              const isTopThree = entry.rank <= 3;

              const getBgColor = () => {
                if (isCurrentPlayer) return 'bg-brand-lime';
                if (entry.rank === 1) return 'bg-yellow-100';
                if (entry.rank === 2) return 'bg-gray-100';
                if (entry.rank === 3) return 'bg-orange-100';
                return 'bg-white';
              };

              const getMedalEmoji = () => {
                if (entry.rank === 1) return '🥇';
                if (entry.rank === 2) return '🥈';
                if (entry.rank === 3) return '🥉';
                return null;
              };

              return (
                <motion.div
                  key={`${entry.rank}-${entry.name}`}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className={`mb-3 p-4 rounded-xl border-2 ${
                    isCurrentPlayer
                      ? 'border-brand-olive'
                      : isTopThree
                      ? 'border-yellow-400'
                      : 'border-gray-200'
                  } ${getBgColor()} elegant-shadow`}
                >
                  <div className="flex items-center gap-3">
                    {/* Rank */}
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-brand-dark text-white flex items-center justify-center font-bold text-lg">
                      {getMedalEmoji() || `#${entry.rank}`}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-lg text-brand-dark truncate">
                        {entry.name}
                        {isCurrentPlayer && (
                          <span className="ml-2 text-sm font-normal text-brand-olive">
                            (You!)
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 truncate">{entry.company}</div>
                    </div>

                    {/* Score */}
                    <div className="text-right flex-shrink-0">
                      <div className="font-bold text-xl text-brand-dark">
                        {entry.score.toLocaleString()}
                      </div>
                      {entry.longest_streak >= 3 && (
                        <div className="text-xs text-orange-500">
                          🔥 {entry.longest_streak}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Footer - Stats */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="text-center text-sm text-gray-500">
          <div>Total Players: {leaderboard.length}</div>
          {leaderboard[0] && (
            <div className="mt-2 text-brand-olive font-semibold">
              Top Score: {leaderboard[0].score.toLocaleString()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
