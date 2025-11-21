/**
 * Calculate score for a given answer
 * @param {Object} question - The question object
 * @param {number} timeRemaining - Time remaining when answer was submitted
 * @param {number} currentStreak - Current streak before this answer
 * @param {boolean} isCorrect - Whether the answer is correct
 * @returns {Object} Score calculation details
 */
export function calculateScore(question, timeRemaining, currentStreak, isCorrect) {
  if (!isCorrect) {
    return {
      pointsEarned: 0,
      breakdown: { base_points: 0, time_bonus: 0, multiplier: 1, streak: 0 },
      newStreak: 0,
    };
  }

  // Base points by difficulty
  const basePointsMap = {
    easy: 100,
    medium: 150,
    hard: 250,
    expert: 400,
    surprise: 200,
  };

  const basePoints = basePointsMap[question.difficulty] || 100;

  // Time bonus
  const timePercentage = timeRemaining / question.timer_seconds;
  let timeBonus = 0;

  if (timePercentage > 0.66) {
    timeBonus = 50;
  } else if (timePercentage > 0.33) {
    timeBonus = 25;
  }

  // Streak multiplier
  const newStreak = currentStreak + 1;
  let multiplier = 1;

  if (newStreak >= 6) {
    multiplier = 5;
  } else if (newStreak >= 4) {
    multiplier = 3;
  } else if (newStreak >= 2) {
    multiplier = 2;
  }

  const pointsEarned = (basePoints + timeBonus) * multiplier;

  return {
    pointsEarned,
    breakdown: {
      base_points: basePoints,
      time_bonus: timeBonus,
      multiplier,
      streak: newStreak,
    },
    newStreak,
  };
}

/**
 * Calculate total game time from answers
 * @param {Array} answers - Array of answer records
 * @param {Array} questions - Array of question objects
 * @returns {number} Total time in seconds
 */
export function calculateTotalTime(answers, questions) {
  let totalTime = 0;

  answers.forEach((answer) => {
    const question = questions.find((q) => q.id === answer.question_id);
    if (question) {
      const timeUsed = question.timer_seconds - answer.time_remaining;
      totalTime += timeUsed;
    }
  });

  return Math.round(totalTime);
}

/**
 * Format time in seconds to human-readable string
 * @param {number} seconds - Time in seconds
 * @returns {string} Formatted time string (e.g., "4m 23s")
 */
export function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${minutes}m ${secs}s`;
}
