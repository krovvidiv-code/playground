import { pool } from './connection.js';

const questions = [
  // EASY QUESTIONS (15)
  {
    id: 'easy_01',
    difficulty: 'easy',
    category: 'ai_agents',
    question_text: 'What distinguishes an AI agent from a simple LLM chat interface?',
    answers: [
      { id: 'a', text: 'Agents have better grammar', correct: false },
      { id: 'b', text: 'Agents can take actions and use tools autonomously', correct: true },
      { id: 'c', text: 'Agents are always more expensive', correct: false },
      { id: 'd', text: 'Agents require quantum computing', correct: false },
    ],
    explanation: 'Agents can autonomously use tools and take actions beyond just generating text.',
    timer_seconds: 15,
  },
  {
    id: 'easy_02',
    difficulty: 'easy',
    category: 'ai_agents',
    question_text: 'In a multi-agent system, what is "orchestration"?',
    answers: [
      { id: 'a', text: 'Playing music for the AI', correct: false },
      { id: 'b', text: 'Coordinating multiple specialized agents to solve complex tasks', correct: true },
      { id: 'c', text: 'Training models simultaneously', correct: false },
      { id: 'd', text: 'Making agents dance', correct: false },
    ],
    explanation: 'Orchestration coordinates multiple specialized agents to work together on complex problems.',
    timer_seconds: 15,
  },
  {
    id: 'easy_03',
    difficulty: 'easy',
    category: 'ai_production',
    question_text: 'What is "context" in AI for production systems?',
    answers: [
      { id: 'a', text: 'Only the last user message', correct: false },
      { id: 'b', text: 'The integrated understanding of code, infrastructure, telemetry, and knowledge', correct: true },
      { id: 'c', text: 'The datacenter temperature', correct: false },
      { id: 'd', text: 'Coffee breaks between deployments', correct: false },
    ],
    explanation: 'Production context integrates understanding across code, infrastructure, telemetry, and institutional knowledge.',
    timer_seconds: 15,
  },
  {
    id: 'easy_04',
    difficulty: 'easy',
    category: 'production_systems',
    question_text: 'What is "toil" in SRE terminology?',
    answers: [
      { id: 'a', text: 'Manual, repetitive operational work that doesn\'t provide lasting value', correct: true },
      { id: 'b', text: 'Hard physical labor', correct: false },
      { id: 'c', text: 'Difficult debugging sessions', correct: false },
      { id: 'd', text: 'Writing documentation', correct: false },
    ],
    explanation: 'Toil is manual, repetitive work that could be automated and doesn\'t improve systems long-term.',
    timer_seconds: 15,
  },
  {
    id: 'easy_05',
    difficulty: 'easy',
    category: 'production_systems',
    question_text: 'What causes most production incidents?',
    answers: [
      { id: 'a', text: 'Hardware failures', correct: false },
      { id: 'b', text: 'Changes (deployments, configs, infrastructure)', correct: true },
      { id: 'c', text: 'Cosmic rays', correct: false },
      { id: 'd', text: 'Hackers', correct: false },
    ],
    explanation: 'Most incidents are caused by changes to systems - deployments, configuration changes, or infrastructure updates.',
    timer_seconds: 15,
  },

  // MEDIUM QUESTIONS (15)
  {
    id: 'medium_01',
    difficulty: 'medium',
    category: 'production_systems',
    question_text: 'What percentage of engineering time is typically spent on production operations vs. new features?',
    answers: [
      { id: 'a', text: '20-30%', correct: false },
      { id: 'b', text: '40-50%', correct: false },
      { id: 'c', text: '60-70%', correct: true },
      { id: 'd', text: '5-10%', correct: false },
    ],
    explanation: 'Most engineering teams spend 60-70% of time on production operations, leaving only 30-40% for new features.',
    timer_seconds: 12,
  },
  {
    id: 'medium_02',
    difficulty: 'medium',
    category: 'production_systems',
    question_text: 'What is the "blast radius" in production incidents?',
    answers: [
      { id: 'a', text: 'How loud the on-call alert is', correct: false },
      { id: 'b', text: 'The scope of systems and users affected by an incident', correct: true },
      { id: 'c', text: 'The distance from the datacenter', correct: false },
      { id: 'd', text: 'Your manager\'s reaction', correct: false },
    ],
    explanation: 'Blast radius measures how many systems, services, and users are impacted by an incident.',
    timer_seconds: 12,
  },
  {
    id: 'medium_03',
    difficulty: 'medium',
    category: 'production_systems',
    question_text: 'In modern microservices, how many services does a typical large company run?',
    answers: [
      { id: 'a', text: '10-50', correct: false },
      { id: 'b', text: '100-500', correct: false },
      { id: 'c', text: '1,000-5,000', correct: true },
      { id: 'd', text: 'Exactly 42', correct: false },
    ],
    explanation: 'Large companies typically run thousands of microservices across their production environments.',
    timer_seconds: 12,
  },

  // HARD QUESTIONS (15)
  {
    id: 'hard_01',
    difficulty: 'hard',
    category: 'ai_production',
    question_text: 'What makes autonomous AI investigation different from traditional root cause analysis?',
    answers: [
      { id: 'a', text: 'It\'s just faster search', correct: false },
      { id: 'b', text: 'It can reason across multiple data sources and execute investigative actions', correct: true },
      { id: 'c', text: 'It always finds the answer', correct: false },
      { id: 'd', text: 'It replaces human engineers entirely', correct: false },
    ],
    explanation: 'Autonomous AI can reason across logs, metrics, traces, and code while executing investigative actions.',
    timer_seconds: 15,
  },
  {
    id: 'hard_02',
    difficulty: 'hard',
    category: 'technical',
    question_text: 'What is the primary challenge in observability for distributed systems?',
    answers: [
      { id: 'a', text: 'Too much data storage', correct: false },
      { id: 'b', text: 'Correlating events across services and maintaining causality', correct: true },
      { id: 'c', text: 'Making pretty dashboards', correct: false },
      { id: 'd', text: 'Choosing between vendors', correct: false },
    ],
    explanation: 'The main challenge is correlating events across distributed services while preserving causal relationships.',
    timer_seconds: 15,
  },

  // EXPERT QUESTIONS (15)
  {
    id: 'expert_01',
    difficulty: 'expert',
    category: 'ai_production',
    question_text: 'Why is hallucination particularly dangerous in production AI systems?',
    answers: [
      { id: 'a', text: 'It makes wrong suggestions', correct: false },
      { id: 'b', text: 'It can execute incorrect actions with confidence, causing real incidents', correct: true },
      { id: 'c', text: 'It\'s not dangerous if supervised', correct: false },
      { id: 'd', text: 'It only affects chatbots', correct: false },
    ],
    explanation: 'In production systems, AI agents can execute actions, so hallucinations can cause real outages and incidents.',
    timer_seconds: 20,
  },
  {
    id: 'expert_02',
    difficulty: 'expert',
    category: 'technical',
    question_text: 'What is the fundamental tension in production system design?',
    answers: [
      { id: 'a', text: 'Speed vs. accuracy', correct: false },
      { id: 'b', text: 'Availability vs. consistency in the presence of network partitions', correct: true },
      { id: 'c', text: 'Cost vs. performance', correct: false },
      { id: 'd', text: 'Security vs. usability', correct: false },
    ],
    explanation: 'The CAP theorem shows you must choose between availability and consistency during network partitions.',
    timer_seconds: 20,
  },

  // SURPRISE QUESTIONS (35)
  {
    id: 'surprise_01',
    difficulty: 'surprise',
    category: 'surprise',
    question_text: 'What year was the term "AI" first coined?',
    answers: [
      { id: 'a', text: '1984', correct: false },
      { id: 'b', text: '1956', correct: true },
      { id: 'c', text: '2010', correct: false },
      { id: 'd', text: '1776', correct: false },
    ],
    explanation: 'The term "Artificial Intelligence" was coined at the Dartmouth Conference in 1956.',
    timer_seconds: 10,
  },
  {
    id: 'surprise_02',
    difficulty: 'surprise',
    category: 'surprise',
    question_text: 'Complete this Silicon Valley pun: "There are 10 types of people..."',
    answers: [
      { id: 'a', text: 'Those who understand binary and those who don\'t', correct: true },
      { id: 'b', text: 'Engineers and everyone else', correct: false },
      { id: 'c', text: 'Coffee drinkers and liars', correct: false },
      { id: 'd', text: 'AWS users and everyone else', correct: false },
    ],
    explanation: '10 in binary equals 2 in decimal - those who understand binary and those who don\'t!',
    timer_seconds: 10,
  },
  {
    id: 'surprise_03',
    difficulty: 'surprise',
    category: 'surprise',
    question_text: 'What does MTTR stand for in production systems?',
    answers: [
      { id: 'a', text: 'Mean Time To Repair', correct: true },
      { id: 'b', text: 'My Team Needs Rest', correct: false },
      { id: 'c', text: 'Maximum Time To React', correct: false },
      { id: 'd', text: 'Minimal Testing Time Required', correct: false },
    ],
    explanation: 'MTTR stands for Mean Time To Repair - the average time to fix an incident.',
    timer_seconds: 10,
  },
  {
    id: 'surprise_04',
    difficulty: 'surprise',
    category: 'surprise',
    question_text: 'Who is credited with creating the first compiler?',
    answers: [
      { id: 'a', text: 'Alan Turing', correct: false },
      { id: 'b', text: 'Grace Hopper', correct: true },
      { id: 'c', text: 'Dennis Ritchie', correct: false },
      { id: 'd', text: 'Linus Torvalds', correct: false },
    ],
    explanation: 'Grace Hopper created the first compiler in 1952 for the A-0 programming language.',
    timer_seconds: 10,
  },
];

async function seed() {
  try {
    console.log('🌱 Seeding database with questions...');

    for (const question of questions) {
      await pool.query(
        `INSERT INTO questions (id, difficulty, category, question_text, answers, explanation, timer_seconds)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (id) DO UPDATE SET
           difficulty = $2,
           category = $3,
           question_text = $4,
           answers = $5,
           explanation = $6,
           timer_seconds = $7`,
        [
          question.id,
          question.difficulty,
          question.category,
          question.question_text,
          JSON.stringify(question.answers),
          question.explanation,
          question.timer_seconds,
        ]
      );
    }

    console.log(`✅ Successfully seeded ${questions.length} questions`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
