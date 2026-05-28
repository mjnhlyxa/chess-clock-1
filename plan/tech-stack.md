# Chess Clock — Technology Stack

## Core Dependencies

### Frontend (apps/web)

| Package | Version | Purpose |
|---------|---------|---------|
| next | 14+ | React framework, App Router |
| react | 18+ | UI library |
| typescript | 5.x | Type safety, strict mode |
| tailwindcss | 3.x | Utility-first styling |
| @tanstack/react-query | 5+ | Server state management, polling |
| zustand | 4+ | Lightweight client state |
| clsx | 2+ | Conditional class names |
| date-fns | 3+ | Date formatting |

### Backend (apps/api)

| Package | Version | Purpose |
|---------|---------|---------|
| fastapi | 0.115+ | Python async web framework |
| uvicorn | 0.30+ | ASGI server |
| motor | 3.6+ | Async MongoDB driver |
| pydantic | 2+ | Data validation |
| python-dotenv | 1+ | Environment variables |
| websockets | 12+ | WebSocket support |
| secrets | (stdlib) | Room code generation |

## Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| typescript | 5.x | Type checking |
| eslint | 8+ | Linting (web) |
| prettier | 3+ | Code formatting |
| @typescript-eslint/eslint-plugin | 7+ | ESLint rules for TS |

## Package Manager

- **Bun** 1.x — Monorepo package management, fast installs
- **pip** — Python dependencies (via requirements.txt)

## Infrastructure

| Service | Purpose | Tier |
|---------|---------|------|
| Vercel | Frontend hosting, serverless functions | Free |
| MongoDB Atlas | Database (10.60.184.61:27017) | M0 Free |
| GitHub | Source code, CI/CD | Free |

## Development Tools

| Tool | Purpose |
|------|---------|
| VS Code | IDE (recommended) |
| MongoDB Compass | Database GUI |
| Postman | API testing |
| Vercel CLI | Local dev server |

## API Documentation

| Tool | Purpose |
|------|---------|
| Swagger UI | Auto-generated API docs at /docs |
| ReDoc | Alternative API docs at /redoc |

## Testing

| Tool | Purpose |
|------|---------|
| Playwright | E2E testing (MCP) |
| Vitest | Unit testing for frontend |
| pytest | Python unit testing for backend |

## File Structure Reference

```
chess-clock/
├── apps/
│   ├── web/                 # Next.js 14
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                 # Lobby
│   │   │   ├── clock/
│   │   │   │   └── [roomId]/
│   │   │   │       └── page.tsx        # Clock game
│   │   │   ├── tournament/
│   │   │   │   └── [tournamentId]/
│   │   │   │       └── page.tsx
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── ui/                    # Reusable UI
│   │   │   ├── clock/                 # Clock-specific
│   │   │   └── tournament/            # Tournament-specific
│   │   ├── lib/
│   │   │   ├── clock-engine.ts        # Pure clock logic
│   │   │   ├── player.ts              # UUID generation
│   │   │   └── api.ts                 # API client
│   │   ├── hooks/
│   │   │   ├── useClockEngine.ts
│   │   │   └── useWebSocket.ts
│   │   ├── contexts/
│   │   │   └── ClockContext.tsx
│   │   └── package.json
│   └── api/                 # FastAPI
│       ├── main.py
│       ├── config.py
│       ├── db/
│       │   └── mongodb.py
│       ├── models/
│       │   ├── game.py
│       │   ├── room.py
│       │   └── tournament.py
│       ├── schemas/
│       │   ├── game.py
│       │   ├── room.py
│       │   └── tournament.py
│       ├── routers/
│       │   ├── rooms.py
│       │   ├── games.py
│       │   ├── tournaments.py
│       │   └── websocket.py
│       ├── services/
│       │   ├── clock_service.py
│       │   ├── room_service.py
│       │   └── tournament_service.py
│       └── requirements.txt
├── package.json             # Bun workspace root
├── bun.lockb
└── README.md
```
