# Setup Guide - Resolve AI Trivia Game

## Prerequisites

- **Node.js** 18+ installed
- **PostgreSQL** 15+ installed and running
- **Redis** 7+ installed and running (optional but recommended)

## Quick Start

### 1. Install Dependencies

```bash
npm run install:all
```

This will install dependencies for both frontend and backend.

### 2. Set Up Database

#### Create PostgreSQL Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE trivia_game;

# Exit psql
\q
```

#### Configure Environment

```bash
# Copy backend environment file
cd backend
cp .env.example .env

# Edit .env with your database credentials
nano .env  # or use your preferred editor
```

Update these values in `.env`:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=trivia_game
DB_USER=postgres
DB_PASSWORD=your_password_here
```

#### Run Migrations

```bash
# From backend directory
npm run db:migrate
```

#### Seed Questions

```bash
# From backend directory
npm run db:seed
```

### 3. Start Redis (Optional)

If you have Redis installed:

```bash
redis-server
```

If you don't have Redis, the app will work but rate limiting will be less effective.

### 4. Start the Application

#### Option A: Start Everything at Once (Recommended)

```bash
# From project root
npm run dev
```

This starts both frontend and backend concurrently.

#### Option B: Start Separately

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

### 5. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

## Development

### Frontend Development

The frontend is built with:
- React 18 + TypeScript
- Tailwind CSS (with your brand colors)
- Framer Motion for animations
- Zustand for state management

**Key Files:**
- `frontend/src/components/` - React components
- `frontend/src/store/gameStore.ts` - Global state
- `frontend/tailwind.config.js` - Brand colors and styling

### Backend Development

The backend uses:
- Node.js + Express
- PostgreSQL for data
- Redis for caching (optional)
- Socket.io for real-time updates

**Key Files:**
- `backend/src/routes/` - API endpoints
- `backend/src/utils/scoring.js` - Scoring logic
- `backend/src/utils/randomization.js` - Question selection

### Database Management

**View all players:**
```sql
SELECT * FROM players;
```

**View all games:**
```sql
SELECT * FROM games ORDER BY score DESC LIMIT 10;
```

**View leaderboard:**
```sql
SELECT * FROM leaderboard_overall;
```

**Refresh leaderboard manually:**
```sql
SELECT refresh_leaderboard();
```

**Reset database:**
```bash
cd backend
npm run db:migrate  # Drops and recreates all tables
npm run db:seed     # Re-adds questions
```

## Troubleshooting

### Frontend Issues

**Issue**: Vite won't start
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Issue**: Tailwind styles not working
```bash
# Restart the dev server
npm run dev
```

### Backend Issues

**Issue**: Database connection failed
- Check PostgreSQL is running: `psql -U postgres`
- Verify credentials in `backend/.env`
- Ensure database exists: `CREATE DATABASE trivia_game;`

**Issue**: Port 3000 already in use
```bash
# Kill process using port 3000
lsof -ti:3000 | xargs kill -9
# Or change PORT in backend/.env
```

**Issue**: Redis connection error
- If Redis isn't installed, comment out Redis-related code
- Or install Redis: `brew install redis` (Mac) or `apt-get install redis` (Linux)

### Common Issues

**Issue**: CORS errors
- Ensure backend is running on port 3000
- Check CORS_ORIGIN in `backend/.env` matches frontend URL

**Issue**: Questions not loading
- Run: `cd backend && npm run db:seed`
- Check: `psql -U postgres -d trivia_game -c "SELECT COUNT(*) FROM questions;"`

## Production Deployment

### Environment Variables

**Backend (.env):**
```bash
NODE_ENV=production
PORT=3000
DATABASE_URL=your_production_database_url
REDIS_URL=your_production_redis_url
CORS_ORIGIN=https://your-domain.com
```

### Build Frontend

```bash
cd frontend
npm run build
```

The built files will be in `frontend/dist/`.

### Deploy Options

1. **All-in-one server**: Serve frontend build from Express
2. **Separate hosting**: Frontend on Vercel/Netlify, Backend on Render/Railway
3. **Docker**: Use Docker Compose for containerized deployment

### Database Backups

```bash
# Backup
pg_dump -U postgres trivia_game > backup.sql

# Restore
psql -U postgres trivia_game < backup.sql
```

## Testing

### Manual Testing Checklist

- [ ] Welcome screen loads with brand colors
- [ ] Can enter name, email, company
- [ ] Email validation works
- [ ] Game starts with 12 questions
- [ ] Timer counts down correctly
- [ ] Answers can be selected
- [ ] Feedback shows after answer
- [ ] Score calculates correctly
- [ ] Streak multiplier works
- [ ] End screen shows final results
- [ ] Leaderboard updates in real-time
- [ ] Can play again

### API Testing

```bash
# Health check
curl http://localhost:3000/health

# Get stats
curl http://localhost:3000/api/v1/stats

# Get leaderboard
curl http://localhost:3000/api/v1/leaderboard/overall
```

## Support

For issues or questions:
1. Check this setup guide
2. Review error logs in terminal
3. Check browser console (F12) for frontend errors
4. Verify database connection and data

## Next Steps

Once everything is running:
1. Customize the 65 questions in `backend/src/db/seed.js`
2. Add your logo and branding assets
3. Generate QR code for demo bookings
4. Test on large touchscreen display
5. Configure production environment
6. Set up monitoring and backups

Happy coding! 🎮
