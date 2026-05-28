# Chess Clock

A professional web-based chess clock for competitive and casual play.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: FastAPI (Python), MongoDB (motor async driver)
- **Package Manager**: Bun
- **Database**: MongoDB Atlas (10.60.184.61:27017)

## Project Structure

```
chess-clock/
├── apps/
│   ├── web/          # Next.js frontend
│   │   ├── src/
│   │   │   ├── app/           # App Router pages
│   │   │   ├── components/     # React components
│   │   │   ├── lib/           # Utilities
│   │   │   ├── contexts/      # React contexts
│   │   │   └── types/         # TypeScript types
│   │   └── package.json
│   └── api/           # FastAPI backend
│       ├── main.py            # FastAPI app
│       ├── routers/           # API routes
│       ├── services/          # Business logic
│       ├── schemas/           # Pydantic models
│       └── db/                # MongoDB connection
├── package.json       # Bun workspace root
└── README.md
```

## Local Development

### Prerequisites

- Bun 1.x
- Python 3.11+
- MongoDB (local or Atlas)

### Setup

1. Install dependencies:
```bash
bun install
```

2. Set up environment variables:

For `apps/web/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

For `apps/api/.env`:
```
MONGODB_URL=mongodb://10.60.184.61:27017
MONGODB_DB=chess_clock
CORS_ORIGIN=http://localhost:3000
```

3. Start the API:
```bash
cd apps/api
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

4. Start the web app:
```bash
bun --filter web dev
```

## Features

- Multiple time controls (Bullet, Blitz, Rapid, Classical)
- Custom time control builder
- Local 2-player mode
- Online multiplayer via WebSocket
- Tournament mode (Swiss pairing)
- Audio feedback (switch beep, warning, flag)
- Mobile responsive

## Deployment

- Frontend: Vercel
- Backend: Vercel (Python runtime)
- Database: MongoDB Atlas

## API Endpoints

### Rooms
- `POST /api/rooms` - Create room
- `GET /api/rooms` - List public rooms
- `GET /api/rooms/{code}` - Get room
- `POST /api/rooms/{id}/join` - Join room

### Games
- `POST /api/games` - Create game
- `GET /api/games/{id}` - Get game state
- `POST /api/games/{id}/switch` - Switch clock
- `POST /api/games/{id}/pause` - Pause
- `POST /api/games/{id}/resume` - Resume
- `POST /api/games/{id}/flag` - Flag (time out)

### Tournaments
- `POST /api/tournaments` - Create tournament
- `GET /api/tournaments` - List tournaments
- `POST /api/tournaments/{id}/register` - Register
- `POST /api/tournaments/{id}/start` - Start tournament

### WebSocket
- `WS /ws/clock/{roomCode}` - Real-time clock sync
