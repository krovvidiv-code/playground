# Resolve AI Trivia Game

Interactive trivia game for AWS re:Invent 2025 - Booth #712

## Features

- 12-question progressive difficulty game with 4 surprise rounds
- Real-time leaderboard with multiple categories
- Sophisticated scoring: base points + time bonuses + streak multipliers
- Elegant, branded UI optimized for large touchscreens
- Rate limiting and anti-gaming measures

## Tech Stack

**Frontend:**
- React 18 + TypeScript
- Tailwind CSS for styling
- Framer Motion for animations
- Zustand for state management
- Vite for build tooling

**Backend:**
- Node.js + Express
- PostgreSQL database
- Redis for caching
- Socket.io for real-time updates

## Quick Start

```bash
# Install dependencies
npm run install:all

# Set up database
cd backend
cp .env.example .env
# Edit .env with your database credentials
npm run db:migrate
npm run db:seed

# Run development servers
cd ..
npm run dev
```

Frontend: http://localhost:5173
Backend: http://localhost:3000

## Project Structure

```
├── frontend/          # React application
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── store/        # State management
│   │   ├── api/          # API client
│   │   └── types/        # TypeScript types
│   └── public/
├── backend/           # Express API
│   ├── src/
│   │   ├── routes/      # API routes
│   │   ├── db/          # Database setup
│   │   └── utils/       # Utilities
│   └── .env
└── docs/             # Requirements documentation
```

## Brand Colors

- Off-white: `#F8F8F5`
- Olive Green: `#657220`
- Dark Gray: `#222222`
- Lime Green: `#D9F400`

## Fonts

- Body: Inter
- Headings: Young Serif
