# Chess Clock — Technical Plan

> **Status**: Draft | Created: 2026-05-29 | Last Updated: 2026-05-29
> **C4 Level**: 1 — Context Overview

## 1. Game Overview

### 1.1 Game Concept
A professional-grade web chess clock for competitive and casual play, supporting multiple time controls (bullet, blitz, rapid, classical), two-player local mode, and online tournament mode with real-time synchronization. Designed for chess players who need precision timing, fairness enforcement, and tournament-ready features.

### 1.2 Game Type
- **Genre**: Board game / Timing utility
- **Platform**: Web browser (desktop primary, mobile responsive)
- **Session Length**: Variable per time control (1min bullet to 60min classical)
- **Multiplayer Model**: Local 2-player (tap to switch) + Online tournament mode (WebSocket real-time)
- **Account Required**: No — anonymous local play; optional account for tournament persistence

### 1.3 Target Audience
- Casual chess players needing a reliable clock for OTB (over-the-board) games
- Tournament organizers running online events
- Chess clubs practicing timed matches
- Speed chess enthusiasts (bullet/blitz)

## 2. System Context (C4 L1)

### 2.1 User Interactions

```
┌─────────────────────────────────────────────────────────────┐
│                        USERS                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │ Desktop     │  │ Mobile      │  │ Tournament          │ │
│  │ Browser     │  │ Browser     │  │ Organizer          │ │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘ │
└─────────┼────────────────┼─────────────────────┼────────────┘
          │                │                     │
          ▼                ▼                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    Chess Clock                              │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐  │
│  │ Frontend: Next.js App (Browser)                      │  │
│  │ - Lobby page (time control selection)                │  │
│  │ - Game clock page (dual timer display)              │  │
│  │ - Tournament dashboard (organizer view)             │  │
│  │ - Settings/preferences page                          │  │
│  └──────────────────────────┬──────────────────────────┘  │
│                             │                               │
│  ┌──────────────────────────▼──────────────────────────┐  │
│  │ Backend: FastAPI (Python)                           │  │
│  │ - REST API for rooms, games, tournaments           │  │
│  │ - WebSocket for real-time clock sync               │  │
│  │ - Tournament management endpoints                   │  │
│  └──────────────────────────┬──────────────────────────┘  │
│                             │                               │
│  ┌──────────────────────────▼──────────────────────────┐  │
│  │ Database: MongoDB                                   │  │
│  │ - games (clock sessions, move history)            │  │
│  │ - rooms (active rooms, player presence)            │  │
│  │ - tournaments (brackets, pairings)                │  │
│  │ - users (anonymous IDs, preferences)               │  │
│  └──────────────────────────┬──────────────────────────┘  │
│                             │                               │
│  ┌──────────────────────────▼──────────────────────────┐  │
│  │ CDN/Cache: Vercel Edge + MongoDB Atlas              │  │
│  │ - Static asset caching                              │  │
│  │ - Real-time data sync                              │  │
│  └─────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 External System Integrations
| External System | Purpose | Integration Method |
|-----------------|---------|-------------------|
| MongoDB Atlas | Persistent game data, tournament state | pymongo / motor (async driver) |
| Vercel | Hosting & Serverless | Auto-deploy on git push |
| WebSocket Gateway | Real-time clock sync | FastAPI WebSocket |
| Audio CDN | Sound effects (beeps, alerts) | Static assets in /public |

### 2.3 Data Flow Overview
1. User opens URL → Vercel serves Next.js static/app pages
2. User selects time control → stored in component state
3. User taps to start clock → local timer begins, WebSocket notifies opponent
4. Each tap/switch → timer stops on one side, starts on other, broadcast to all clients
5. Time expires → game over, result saved to MongoDB
6. Tournament mode → organizer creates event, players join rounds

### 2.4 Key Non-Functional Requirements
- **Performance**: First contentful paint < 1.5s, clock update latency < 50ms
- **Scalability**: Support 200 concurrent clock sessions
- **Availability**: 99.5% uptime (Vercel SLA)
- **Data Persistence**: Clock state persists to MongoDB every 5 seconds during active games
- **Mobile Support**: Full gameplay at 320px viewport, large tap targets (min 48px)
- **Timer Precision**: < 100ms drift over 10 minutes

## 3. Technology Stack Summary

| Layer | Technology | Version | Notes |
|-------|-----------|--------|-------|
| Frontend Framework | Next.js | 14+ | App Router, Server Components |
| Mobile Framework | React Native (future) | 0.76+ | Cross-platform |
| Language | TypeScript | 5.x | Strict mode |
| Styling | Tailwind CSS | 3.x | Mobile-first responsive |
| Backend Framework | FastAPI | 0.115+ | Python async |
| Language (Backend) | Python | 3.11+ | Type hints, async/await |
| Database Driver | motor | 3.6+ | Async MongoDB driver |
| Database | MongoDB | Latest | Collections-based |
| DB Host | MongoDB Atlas | M0 | Free tier, 10.60.184.61:27017 |
| Hosting | Vercel | — | Serverless + Frontend |
| Real-time | WebSocket | — | FastAPI WebSocket |
| Package Manager | Bun | 1.x | Monorepo tooling |

## 4. Monorepo Structure

```
chess-clock/
├── apps/
│   ├── web/                 # Next.js 14 frontend
│   │   ├── app/
│   │   │   ├── page.tsx           # Lobby / time control selection
│   │   │   ├── clock/[roomId]/    # Clock game page
│   │   │   ├── tournament/[id]/    # Tournament view
│   │   │   └── api/               # API routes (if any)
│   │   ├── components/
│   │   │   ├── ClockDisplay.tsx   # Main clock component
│   │   │   ├── TimeControlPicker.tsx
│   │   │   ├── PlayerZone.tsx      # Tap zone for each player
│   │   │   └── TournamentBracket.tsx
│   │   └── lib/
│   │       ├── player.ts          # Anonymous ID management
│   │       └── api.ts             # API client
│   └── api/                 # FastAPI backend
│       ├── main.py                  # FastAPI app entry
│       ├── routers/
│       │   ├── rooms.py
│       │   ├── games.py
│       │   ├── tournaments.py
│       │   └── websocket.py
│       ├── models/
│       │   ├── game.py
│       │   ├── room.py
│       │   └── tournament.py
│       ├── services/
│       │   ├── clock_service.py   # Timer logic
│       │   └── tournament_service.py
│       └── db/
│           └── mongodb.py         # DB connection
├── package.json           # Bun workspace root
├── bun.lockb
├── vercel.json
└── README.md
```

## 5. Security Considerations
- Anonymous player IDs (UUID v4) — no PII stored
- No authentication required for core gameplay
- Input validation on all API endpoints (Pydantic models)
- Rate limiting on API routes (FastAPI middleware)
- WebSocket connections authenticated via room codes

## 6. Cost Projection (Free Tier)

| Service | Free Tier Limit | Projected Usage | Buffer |
|---------|-----------------|-----------------|--------|
| Vercel | 100GB bandwidth/mo | ~2GB | OK |
| MongoDB Atlas M0 | 512MB storage | ~50MB | OK |
| Bun | Unlimited | N/A | N/A |

## 7. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|-----------|
| MongoDB storage limit hit | Low | High | Archive old games, TTL indexes |
| WebSocket scalability | Medium | Medium | Use connection pooling, room limits |
| Timer drift between clients | Medium | High | Server-authoritative time, NTP sync |
| Concurrent game limit | Low | Medium | Implement connection limits per room |
