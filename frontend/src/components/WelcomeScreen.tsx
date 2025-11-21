import { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { gameApi } from '../api/client';

export default function WelcomeScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { setPlayerInfo, setGameData, leaderboard } = useGameStore();
  const currentLeader = leaderboard[0];

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const handleStartGame = async () => {
    setError('');

    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }

    if (!email.trim()) {
      setError('Please enter your email');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);

    try {
      const response = await gameApi.startGame(name.trim(), email.trim(), company.trim());
      setPlayerInfo(name.trim(), email.trim(), company.trim());
      setGameData(response.game_id, response.player_id, response.questions);
    } catch (err: any) {
      if (err.response?.status === 429) {
        setError('You can only play once per hour. Please try again later.');
      } else {
        setError(err.response?.data?.error || 'Failed to start game. Please try again.');
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="elegant-shadow-lg bg-white rounded-3xl p-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-serif text-brand-dark mb-4">
            Test Your AI & Production Systems IQ
          </h1>
          <p className="text-2xl text-brand-olive">
            12 questions. Can you make the leaderboard?
          </p>

          {currentLeader && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-6 p-4 bg-brand-lime/10 rounded-xl border border-brand-lime/30"
            >
              <p className="text-lg text-brand-dark">
                🏆 Current Leader: <span className="font-semibold">{currentLeader.name}</span> from{' '}
                <span className="font-semibold">{currentLeader.company}</span> - {currentLeader.score} points
              </p>
            </motion.div>
          )}

          <p className="mt-6 text-lg text-gray-600">
            ⏱️ Estimated time: 4-6 minutes
          </p>
        </div>

        {/* Form */}
        <div className="space-y-6 max-w-xl mx-auto">
          <div>
            <label htmlFor="name" className="block text-lg font-medium text-brand-dark mb-2">
              Full Name *
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-6 py-4 text-xl border-2 border-brand-olive/20 rounded-xl focus:border-brand-olive focus:outline-none transition-colors"
              placeholder="John Smith"
              disabled={isLoading}
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-lg font-medium text-brand-dark mb-2">
              Work Email *
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-6 py-4 text-xl border-2 border-brand-olive/20 rounded-xl focus:border-brand-olive focus:outline-none transition-colors"
              placeholder="john@company.com"
              disabled={isLoading}
            />
          </div>

          <div>
            <label htmlFor="company" className="block text-lg font-medium text-brand-dark mb-2">
              Company
            </label>
            <input
              id="company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full px-6 py-4 text-xl border-2 border-brand-olive/20 rounded-xl focus:border-brand-olive focus:outline-none transition-colors"
              placeholder="Datadog (optional)"
              disabled={isLoading}
            />
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700"
            >
              {error}
            </motion.div>
          )}

          <motion.button
            onClick={handleStartGame}
            disabled={isLoading}
            className="w-full py-6 text-2xl font-bold text-brand-dark bg-brand-lime rounded-xl hover:bg-brand-lime/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all elegant-shadow"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isLoading ? 'Starting Game...' : 'Start Game'}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
