/**
 * Select random items from an array
 * @param {Array} array - Source array
 * @param {number} count - Number of items to select
 * @returns {Array} Randomly selected items
 */
export function selectRandom(array, count) {
  const shuffled = [...array].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * Shuffle array in place
 * @param {Array} array - Array to shuffle
 * @returns {Array} Shuffled array
 */
export function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Generate 12 questions for a game (8 regular + 4 surprises)
 * @param {Array} allQuestions - All available questions
 * @param {Array} userHistory - Questions the user has seen recently
 * @returns {Array} 12 questions for the game
 */
export function generateGameQuestions(allQuestions, userHistory = []) {
  const questions = [];

  // Filter by difficulty and exclude recent questions
  const easyPool = allQuestions.filter(
    (q) => q.difficulty === 'easy' && !userHistory.includes(q.id)
  );
  const mediumPool = allQuestions.filter(
    (q) => q.difficulty === 'medium' && !userHistory.includes(q.id)
  );
  const hardPool = allQuestions.filter(
    (q) => q.difficulty === 'hard' && !userHistory.includes(q.id)
  );
  const expertPool = allQuestions.filter(
    (q) => q.difficulty === 'expert' && !userHistory.includes(q.id)
  );
  const surprisePool = allQuestions.filter(
    (q) => q.difficulty === 'surprise' && !userHistory.includes(q.id)
  );

  // Ensure we have enough questions in each pool
  if (
    easyPool.length < 3 ||
    mediumPool.length < 3 ||
    hardPool.length < 3 ||
    expertPool.length < 3 ||
    surprisePool.length < 4
  ) {
    // If not enough questions (user has played many times), ignore history
    return generateGameQuestions(allQuestions, []);
  }

  // Select 3 from each difficulty (12 total, but 4 will be replaced)
  questions.push(...selectRandom(easyPool, 3));
  questions.push(...selectRandom(mediumPool, 3));
  questions.push(...selectRandom(hardPool, 3));
  questions.push(...selectRandom(expertPool, 3));

  // Replace 4 random positions with surprise questions
  const surprisePositions = selectRandom([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 4);
  const selectedSurprises = selectRandom(surprisePool, 4);

  surprisePositions.forEach((pos, index) => {
    questions[pos] = selectedSurprises[index];
  });

  // Shuffle answer order for each question
  questions.forEach((q) => {
    q.answers = shuffleArray(q.answers);
  });

  return questions;
}

/**
 * Prepare question for client (remove correct answer flag)
 * @param {Object} question - Question object
 * @returns {Object} Sanitized question for client
 */
export function sanitizeQuestion(question) {
  return {
    ...question,
    question: question.question_text,
    answers: question.answers.map(({ id, text }) => ({ id, text })),
  };
}
