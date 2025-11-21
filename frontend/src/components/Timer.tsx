import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface TimerProps {
  duration: number;
  isActive: boolean;
  onExpire: () => void;
  onTick: (timeRemaining: number) => void;
}

export default function Timer({ duration, isActive, onExpire, onTick }: TimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(duration);

  useEffect(() => {
    setTimeRemaining(duration);
  }, [duration]);

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        const next = Math.max(0, prev - 0.1);
        onTick(next);

        if (next === 0) {
          clearInterval(interval);
          onExpire();
        }

        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isActive, onExpire, onTick]);

  const percentage = (timeRemaining / duration) * 100;
  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Color logic
  const getColor = () => {
    if (percentage > 66) return '#4CAF50'; // Green
    if (percentage > 33) return '#FFC107'; // Yellow
    if (percentage > 25) return '#FF9800'; // Orange
    return '#F44336'; // Red
  };

  const isCritical = percentage <= 25;

  return (
    <div className="relative">
      <svg width="200" height="200" className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx="100"
          cy="100"
          r="90"
          stroke="#E5E7EB"
          strokeWidth="12"
          fill="transparent"
        />
        {/* Progress circle */}
        <motion.circle
          cx="100"
          cy="100"
          r="90"
          stroke={getColor()}
          strokeWidth="12"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={isCritical ? 'timer-critical' : ''}
          style={{
            transition: 'stroke-dashoffset 0.1s linear, stroke 0.3s ease',
          }}
        />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          className={`text-6xl font-bold ${isCritical ? 'text-red-500' : 'text-brand-dark'}`}
          animate={isCritical ? { scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          {Math.ceil(timeRemaining)}
        </motion.div>
      </div>
    </div>
  );
}
