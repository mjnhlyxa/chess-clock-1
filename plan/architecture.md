# Chess Clock — Container Architecture

> **C4 Level**: 2 — Container/Application Architecture

## 1. Application Structure

### 1.1 High-Level Container Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER CLIENT                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Next.js Application (SPA)                   │  │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────────────┐  │  │
│  │  │  Lobby     │ │  Clock     │ │  Tournament        │  │  │
│  │  │  Page      │ │  Game Page │ │  Dashboard         │  │  │
│  │  └────────────┘ └────────────┘ └────────────────────┘  │  │
│  │                                                          │  │
│  │  ┌────────────────────────────────────────────────┐   │  │
│  │  │           Clock Engine (Pure TypeScript)          │   │  │
│  │  │  - timer.ts: precise interval management         │   │  │
│  │  │  - clock.ts: clock state machine                 │   │  │
│  │  │  - timeControls.ts: preset configurations         │   │  │
│  │  └────────────────────────────────────────────────┘   │  │
│  │                                                          │  │
│  │  ┌────────────────────────────────────────────────┐   │  │
│  │  │           Player Identity Manager                │   │  │
│  │  │  - UUID generation (v4)                        │   │  │
│  │  │  - localStorage persistence                    │   │  │
│  │  └────────────────────────────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             │                                   │
│              HTTP/REST + WebSocket                              │
│                             │                                   │
│                             ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   FastAPI Backend                         │  │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────────────┐   │  │
│  │  │ /rooms    │ │ /games     │ │ /ws/clock         │   │  │
│  │  │           │ │           │ │ (WebSocket)        │   │  │
│  │  └────────────┘ └────────────┘ └────────────────────┘   │  │
│  │  ┌──────────────────────────────────────────────────┐   │  │
│  │  │              Tournament Engine                     │   │  │
│  │  │  - Swiss pairing algorithm                        │   │  │
│  │  │  - Round management                              │   │  │
│  │  │  - Bracket generation                            │   │  │
│  │  └──────────────────────────────────────────────────┘   │  │
│  └──────────────────────────┬──────────────────────────────┘  │
│                             │                                   │
│                   MongoDB Protocol (motor)                      │
│                             │                                   │
│                             ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │               MongoDB Atlas (10.60.184.61:27017)          │  │
│  │  ┌────────────┐ ┌────────────────────────────────────┐   │  │
│  │  │  games    │ │  rooms                             │   │  │
│  │  │  collection│ │  collection                       │   │  │
│  │  └────────────┘ └────────────────────────────────────┘   │  │
│  │  ┌──────────────────────────────────────────────────┐   │  │
│  │  │  tournaments  │  players                          │   │  │
│  │  └──────────────────────────────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## 2. Frontend Architecture (apps/web)

### 2.1 Pages/Routes
| Route | Type | Description |
|-------|------|-------------|
| `/` | SSG | Lobby page, time control selection, quick start |
| `/clock/[roomId]` | SSR/CSR | Main clock game page with dual timers |
| `/tournament/[tournamentId]` | CSR | Tournament dashboard, brackets, standings |
| `/history` | CSR | Match history from MongoDB |
| `/settings` | CSR | User preferences (sound, theme) |
| `/api/proxy/[...path]` | API Route | Proxy to FastAPI backend |

### 2.2 Component Hierarchy

```
apps/web/
├── app/
│   ├── layout.tsx              # Root layout with providers
│   ├── page.tsx                # Lobby (SSG) - time control picker
│   ├── clock/
│   │   └── [roomId]/
│   │       └── page.tsx        # Clock game (client component)
│   ├── tournament/
│   │   └── [tournamentId]/
│   │       └── page.tsx        # Tournament view
│   └── globals.css
├── components/
│   ├── ui/                     # Generic UI primitives
│   │   ├── Button.tsx
│   │   ├── Modal.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   └── Badge.tsx
│   └── clock/                  # Chess clock specific
│       ├── ClockDisplay.tsx     # Dual timer display
│       ├── PlayerZone.tsx       # Tap zone (black/white)
│       ├── TimeControlPicker.tsx
│       ├── ClockControls.tsx    # Start/pause/reset
│       └── TimerDisplay.tsx     # Individual timer
│   └── tournament/
│       ├── TournamentBracket.tsx
│       ├── RoundCard.tsx
│       └── PlayerRow.tsx
├── lib/
│   ├── player.ts               # Anonymous ID management
│   ├── api.ts                  # Fetch wrapper for FastAPI
│   └── websocket.ts            # WebSocket client
├── hooks/
│   ├── useClockEngine.ts       # Timer logic hook
│   ├── useWebSocket.ts         # WS connection hook
│   └── useClockSync.ts         # Server sync hook
└── types/
    └── index.ts                # Shared TypeScript types
```

### 2.3 State Management Approach
- **Server State**: React Query / SWR for REST API polling
- **Client State**: React useState/useReducer for UI state
- **Clock State**: Local-first with server sync via WebSocket
- **URL State**: Room ID in URL path for shareability
- **Preferences**: localStorage for sound/theme settings

## 3. Backend Architecture (apps/api)

### 3.1 FastAPI Application Structure

```
apps/api/
├── main.py                     # FastAPI app entry point
├── config.py                   # Settings (DB URL, CORS)
├── db/
│   └── mongodb.py             # Async MongoDB connection (motor)
├── models/
│   ├── game.py                # Game document schema
│   ├── room.py                # Room document schema
│   ├── tournament.py          # Tournament document schema
│   └── player.py              # Player document schema
├── routers/
│   ├── rooms.py               # Room CRUD endpoints
│   ├── games.py               # Game management endpoints
│   ├── tournaments.py         # Tournament endpoints
│   └── websocket.py           # WebSocket handlers
├── services/
│   ├── clock_service.py       # Clock sync logic
│   ├── tournament_service.py  # Swiss/Dutch pairing
│   └── room_service.py        # Room management
└── schemas/
    ├── game.py                # Pydantic request/response models
    ├── room.py
    └── tournament.py
```

### 3.2 API Design

#### Room Management
```
POST /api/rooms
  Request: { name: string, isPrivate: boolean }
  Response: { id: string, name: string, code: string, ... }
  Creates a new room, returns 6-char room code for sharing

GET /api/rooms
  Response: { rooms: Room[] }
  Returns list of public open rooms

GET /api/rooms/{roomId}
  Response: { id, name, code, players, status, gameId }
  Returns room details

DELETE /api/rooms/{roomId}
  Response: { success: boolean }
  Closes room, notifies all connected clients
```

#### Game/Clock Management
```
POST /api/games
  Request: { roomId: string, playerId: string, timeControl: TimeControl }
  Response: { id: string, clockState: ClockState }
  Creates new clock session in room

GET /api/games/{gameId}
  Response: { id, clockState, players, status, moves }
  Returns current clock state

POST /api/games/{gameId}/switch
  Request: { playerId: string }
  Response: { clockState: ClockState }
  Switches active clock to other player, applies increment

POST /api/games/{gameId}/flag
  Request: { playerId: string }
  Response: { winner: string, reason: 'TIME' }
  Called when a player runs out of time
```

#### WebSocket (Real-time Clock Sync)
```
WS /ws/clock/{roomId}
  Client → Server:
    { type: 'SWITCH', playerId: string, timestamp: number }
    { type: 'PAUSE', playerId: string }
    { type: 'RESUME', playerId: string }
    { type: 'SYNC_REQUEST' }

  Server → Client:
    { type: 'CLOCK_UPDATE', clockState: ClockState, timestamp: number }
    { type: 'PLAYER_JOINED', player: Player }
    { type: 'PLAYER_LEFT', playerId: string }
    { type: 'GAME_OVER', winner: string, reason: string }
```

#### Tournament Management
```
POST /api/tournaments
  Request: { name: string, timeControl: TimeControl, format: 'SWISS' | 'ROUND_ROBIN', maxPlayers: number }
  Response: { id: string, ... }
  Creates tournament

GET /api/tournaments/{tournamentId}
  Response: { id, name, players, rounds, standings }

POST /api/tournaments/{tournamentId}/register
  Request: { playerId: string, playerName: string }

POST /api/tournaments/{tournamentId}/start
  Response: { rounds: Round[] }
  Organizer starts tournament, generates first round pairings
```

### 3.3 Data Models

#### games collection
```javascript
{
  _id: ObjectId,
  roomId: ObjectId,
  timeControl: {
    initial: number,        // seconds
    increment: number,      // seconds added per move
    delay: number,          // optional delay (Bronstein)
    type: 'FISCHER' | 'BRONSTEIN' | 'SIMPLE'
  },
  players: [{
    id: string,
    name: string,
    isWhite: boolean,
    connected: boolean
  }],
  clockState: {
    activePlayer: 0 | 1 | null,  // 0=white, 1=black, null=not started
    whiteTime: number,            // milliseconds remaining
    blackTime: number,
    moveCount: number,
    lastSwitch: Date,
    status: 'WAITING' | 'RUNNING' | 'PAUSED' | 'FINISHED'
  },
  result: {
    winner: number,
    reason: 'TIME' | 'RESIGN' | 'ABORT' | 'DRAW'
  } | null,
  createdAt: Date,
  updatedAt: Date
}
```

#### rooms collection
```javascript
{
  _id: ObjectId,
  name: string,
  code: string,             // 6-char alphanumeric for sharing
  isPrivate: boolean,
  gameId: ObjectId | null,
  players: [{
    id: string,
    name: string,
    isWhite: boolean | null,
    connected: boolean,
    joinedAt: Date
  }],
  status: 'WAITING' | 'PLAYING' | 'CLOSED',
  createdAt: Date
}
```

#### tournaments collection
```javascript
{
  _id: ObjectId,
  name: string,
  code: string,
  organizerId: string,
  timeControl: { ... },
  format: 'SWISS' | 'ROUND_ROBIN',
  maxPlayers: number,
  players: [{
    id: string,
    name: string,
    rating: number,
    score: number,
    status: 'REGISTERED' | 'ELIMINATED'
  }],
  rounds: [{
    roundNumber: number,
    pairings: [{
      white: { id: string, name: string },
      black: { id: string, name: string },
      result: { winner: number, reason: string } | null,
      gameId: ObjectId
    }],
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
  }],
  status: 'REGISTRATION' | 'IN_PROGRESS' | 'COMPLETED',
  createdAt: Date
}
```

## 4. Real-time Strategy

### 4.1 Approach: WebSocket + Fallback Polling
- Primary: WebSocket for < 50ms clock sync
- Fallback: REST polling every 2 seconds if WebSocket disconnects
- Server-authoritative: Clock time is determined by server, clients send intent

### 4.2 Connection Management
- Client opens WebSocket on clock page mount
- Server sends heartbeat every 15s to keep connection alive
- Client reconnects automatically on disconnect (exponential backoff)
- Room limited to 2 players + 1 organizer (tournament mode)

### 4.3 Clock Drift Compensation
- Server records last switch timestamp
- On reconnect, client requests current state from server
- Server calculates elapsed time since last switch
- Client adjusts local display to match server

## 5. Deployment Architecture

```
┌──────────────────────────────────────┐
│           Vercel (Frontend)           │
│  - Next.js SSR                       │
│  - Static pages (lobby)               │
│  - API routes (proxy)                 │
└────────────────┬─────────────────────┘
                 │
                 │ HTTP REST + WebSocket
                 │
                 ▼
┌──────────────────────────────────────┐
│         Vercel (Python Runtime)       │
│  - FastAPI serverless                │
│  - WebSocket endpoints               │
│  - MongoDB connections               │
└────────────────┬─────────────────────┘
                 │
        ┌────────┴────────┐
        ▼                ▼
┌──────────────┐  ┌──────────────┐
│  MongoDB     │  │   Vercel    │
│  Atlas       │  │   Edge      │
│  10.60.184.61│  │   Cache     │
└──────────────┘  └──────────────┘
```
