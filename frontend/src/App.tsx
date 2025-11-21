import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from './store/gameStore';
import WelcomeScreen from './components/WelcomeScreen';
import GameScreen from './components/GameScreen';
import EndScreen from './components/EndScreen';
import LeaderboardDisplay from './components/LeaderboardDisplay';
import { gameApi } from './api/client';

function App() {
  const currentScreen = useGameStore((state) => state.currentScreen);
  const setLeaderboard = useGameStore((state) => state.setLeaderboard);

  // Fetch leaderboard on mount and periodically
  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const data = await gameApi.getLeaderboard('overall', 10);
        setLeaderboard(data);
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
      }
    };

    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 10000); // Every 10 seconds

    return () => clearInterval(interval);
  }, [setLeaderboard]);

  return (
    <div className="min-h-screen bg-brand-cream">
      {/* Background pattern */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, ${getComputedStyle(document.documentElement).getPropertyValue('--tw-colors-brand-olive')} 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="relative flex min-h-screen">
        {/* Main content area */}
        <div className="flex-1 flex items-center justify-center p-8">
          <AnimatePresence mode="wait">
            {currentScreen === 'welcome' && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-4xl"
              >
                <WelcomeScreen />
              </motion.div>
            )}

            {currentScreen === 'game' && (
              <motion.div
                key="game"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-6xl"
              >
                <GameScreen />
              </motion.div>
            )}

            {currentScreen === 'end' && (
              <motion.div
                key="end"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-4xl"
              >
                <EndScreen />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Leaderboard sidebar */}
        <div className="w-96 bg-white/50 backdrop-blur-sm border-l border-brand-olive/10">
          <LeaderboardDisplay />
        </div>
      </div>
    </div>
  );
}

export default App;
