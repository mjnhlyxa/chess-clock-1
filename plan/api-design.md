# Chess Clock — API Design

> **C4 Level**: 3 — Component Specification (API)

## 1. API Overview

**Base URL**: `https://chess-clock.vercel.app/api`
**WebSocket URL**: `wss://chess-clock.vercel.app/ws/clock`

All endpoints return JSON. No authentication required for core play (anonymous UUID in headers/body).

## 2. REST Endpoints

### 2.1 Room Endpoints

#### POST /api/rooms — Create Room
**Request:**
```json
{
  "name": "Minh's Game",
  "isPrivate": false
}
```
**Response (201):**
```json
{
  "id": "65f1a2b3c4d5e6f7a8b9c0d1",
  "name": "Minh's Game",
  "code": "ABC123",
  "isPrivate": false,
  "players": [],
  "gameId": null,
  "status": "WAITING",
  "shareUrl": "https://chess-clock.vercel.app/clock/ABC123",
  "createdAt": "2026-05-29T10:00:00Z"
}
```

#### GET /api/rooms — List Public Rooms
**Query Params:** `?status=WAITING&limit=20`
**Response (200):**
```json
{
  "rooms": [
    {
      "id": "65f1a2b3c4d5e6f7a8b9c0d1",
      "name": "Minh's Game",
      "code": "ABC123",
      "isPrivate": false,
      "players": [
        { "id": "uuid-1", "name": "Minh", "isWhite": true, "connected": true }
      ],
      "status": "WAITING"
    }
  ],
  "total": 1
}
```

#### GET /api/rooms/{roomIdOrCode} — Get Room Details
**Response (200):**
```json
{
  "id": "65f1a2b3c4d5e6f7a8b9c0d1",
  "name": "Minh's Game",
  "code": "ABC123",
  "isPrivate": false,
  "players": [...],
  "gameId": "65f1a2b3c4d5e6f7a8b9c0d2",
  "status": "PLAYING"
}
```

#### DELETE /api/rooms/{roomId} — Close Room
**Response (200):**
```json
{ "success": true }
```

### 2.2 Game/Clock Endpoints

#### POST /api/games — Create Game/Clock Session
**Request:**
```json
{
  "roomId": "65f1a2b3c4d5e6f7a8b9c0d1",
  "playerId": "player-uuid",
  "playerName": "Minh",
  "timeControl": {
    "initial": 300000,
    "increment": 3000,
    "delay": 0,
    "type": "FISCHER"
  }
}
```
**Response (201):**
```json
{
  "id": "65f1a2b3c4d5e6f7a8b9c0d2",
  "roomId": "65f1a2b3c4d5e6f7a8b9c0d1",
  "timeControl": {
    "initial": 300000,
    "increment": 3000,
    "type": "FISCHER"
  },
  "players": [
    { "id": "player-uuid", "name": "Minh", "isWhite": true, "connected": true }
  ],
  "clockState": {
    "activePlayer": null,
    "whiteTimeMs": 300000,
    "blackTimeMs": 300000,
    "moveCount": 0,
    "lastSwitch": null,
    "status": "WAITING"
  },
  "result": null
}
```

#### GET /api/games/{gameId} — Get Clock State
**Response (200):**
```json
{
  "id": "65f1a2b3c4d5e6f7a8b9c0d2",
  "roomId": "65f1a2b3c4d5e6f7a8b9c0d1",
  "timeControl": { "initial": 300000, "increment": 3000, "type": "FISCHER" },
  "players": [...],
  "clockState": {
    "activePlayer": 0,
    "whiteTimeMs": 295432,
    "blackTimeMs": 300000,
    "moveCount": 1,
    "lastSwitch": "2026-05-29T10:01:30Z",
    "status": "RUNNING"
  },
  "result": null
}
```

#### POST /api/games/{gameId}/switch — Switch Active Clock
**Request:**
```json
{
  "playerId": "player-uuid",
  "timestamp": 1716974490123
}
```
**Response (200):**
```json
{
  "success": true,
  "clockState": {
    "activePlayer": 1,
    "whiteTimeMs": 294500,
    "blackTimeMs": 300000,
    "moveCount": 2,
    "lastSwitch": "2026-05-29T10:01:32Z",
    "status": "RUNNING"
  }
}
```

#### POST /api/games/{gameId}/pause — Pause Clock
**Request:**
```json
{
  "playerId": "player-uuid"
}
```
**Response (200):**
```json
{
  "success": true,
  "clockState": {
    "activePlayer": 0,
    "whiteTimeMs": 294500,
    "blackTimeMs": 300000,
    "moveCount": 2,
    "lastSwitch": "2026-05-29T10:01:32Z",
    "status": "PAUSED"
  }
}
```

#### POST /api/games/{gameId}/resume — Resume Clock
**Request:**
```json
{
  "playerId": "player-uuid"
}
```
**Response (200):**
```json
{
  "success": true,
  "clockState": { ... "status": "RUNNING" }
}
```

#### POST /api/games/{gameId}/flag — Time Expired
**Request:**
```json
{
  "playerId": "player-uuid"
}
```
**Response (200):**
```json
{
  "success": true,
  "result": {
    "winner": 1,
    "reason": "TIME"
  },
  "clockState": { ... "status": "FINISHED" }
}
```

#### DELETE /api/games/{gameId} — Abort Game
**Response (200):**
```json
{
  "success": true
}
```

### 2.3 Tournament Endpoints

#### POST /api/tournaments — Create Tournament
**Request:**
```json
{
  "name": "Friday Blitz Cup",
  "organizerId": "organizer-uuid",
  "timeControl": { "initial": 180000, "increment": 0, "type": "SIMPLE" },
  "format": "SWISS",
  "maxPlayers": 20
}
```
**Response (201):**
```json
{
  "id": "65f1a2b3c4d5e6f7a8b9c0d3",
  "name": "Friday Blitz Cup",
  "code": "FRD001",
  "organizerId": "organizer-uuid",
  "timeControl": { "initial": 180000, "increment": 0, "type": "SIMPLE" },
  "format": "SWISS",
  "maxPlayers": 20,
  "players": [],
  "rounds": [],
  "status": "REGISTRATION"
}
```

#### GET /api/tournaments/{tournamentId} — Get Tournament
**Response (200):**
```json
{
  "id": "65f1a2b3c4d5e6f7a8b9c0d3",
  "name": "Friday Blitz Cup",
  "code": "FRD001",
  "players": [...],
  "rounds": [...],
  "status": "IN_PROGRESS"
}
```

#### POST /api/tournaments/{tournamentId}/register — Register Player
**Request:**
```json
{
  "playerId": "player-uuid",
  "playerName": "Minh"
}
```
**Response (200):**
```json
{
  "success": true,
  "playerNumber": 5
}
```

#### POST /api/tournaments/{tournamentId}/start — Start Tournament
**Request:**
```json
{
  "organizerId": "organizer-uuid"
}
```
**Response (200):**
```json
{
  "success": true,
  "rounds": [
    {
      "roundNumber": 1,
      "pairings": [
        { "white": { "id": "uuid-1", "name": "Minh" }, "black": { "id": "uuid-2", "name": "Huy" }, "result": null }
      ],
      "status": "PENDING"
    }
  ]
}
```

## 3. WebSocket Protocol

### 3.1 Connection
```
WS /ws/clock/{roomId}?playerId={playerId}
```

### 3.2 Client → Server Messages

```typescript
// Switch clock (tap)
{
  type: "SWITCH",
  playerId: "player-uuid",
  timestamp: 1716974490123  // Client timestamp at tap
}

// Pause
{
  type: "PAUSE",
  playerId: "player-uuid"
}

// Resume
{
  type: "RESUME",
  playerId: "player-uuid"
}

// Request full state sync
{
  type: "SYNC_REQUEST"
}

// Join room (after reconnect)
{
  type: "JOIN",
  playerId: "player-uuid",
  playerName: "Minh"
}
```

### 3.3 Server → Client Messages

```typescript
// Clock state update (after any change)
{
  type: "CLOCK_UPDATE",
  clockState: {
    activePlayer: 0 | 1 | null,
    whiteTimeMs: number,
    blackTimeMs: number,
    moveCount: number,
    lastSwitch: string | null,  // ISO timestamp
    status: "WAITING" | "RUNNING" | "PAUSED" | "FINISHED"
  },
  timestamp: number,  // Server timestamp
  moveCount: number
}

// Player joined
{
  type: "PLAYER_JOINED",
  player: {
    id: string,
    name: string,
    isWhite: boolean
  }
}

// Player left/disconnected
{
  type: "PLAYER_LEFT",
  playerId: string
}

// Game over
{
  type: "GAME_OVER",
  winner: 0 | 1,
  reason: "TIME" | "RESIGN" | "ABORT" | "DRAW"
}

// Full sync response
{
  type: "SYNC_RESPONSE",
  clockState: ClockState,
  players: Player[],
  result: GameResult | null
}

// Error
{
  type: "ERROR",
  code: "NOT_YOUR_TURN" | "GAME_NOT_ACTIVE" | "INVALID_PLAYER",
  message: string
}

// Heartbeat
{
  type: "PING"
}
```

## 4. Error Handling

### 4.1 Error Response Format
```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Human-readable message"
}
```

### 4.2 Error Codes
| HTTP Code | Error Code | Meaning |
|-----------|-----------|---------|
| 400 | INVALID_REQUEST | Malformed request body |
| 400 | INVALID_TIME_CONTROL | Time control values out of range |
| 403 | NOT_YOUR_TURN | Player trying to switch when not their turn |
| 403 | GAME_NOT_ACTIVE | Game is paused/finished |
| 403 | ALREADY_STARTED | Game already has 2 players |
| 404 | GAME_NOT_FOUND | Game ID does not exist |
| 404 | ROOM_NOT_FOUND | Room ID/code does not exist |
| 409 | ROOM_FULL | Cannot join — room has 2 players |
| 409 | ALREADY_IN_GAME | Player already in a game |
| 429 | RATE_LIMITED | Too many requests |

### 4.3 WebSocket Error Codes
| Code | Name | Meaning |
|------|------|---------|
| 4000 | ROOM_NOT_FOUND | Room code invalid |
| 4001 | GAME_NOT_ACTIVE | Cannot join finished game |
| 4002 | ROOM_FULL | Already 2 players |
| 4003 | INVALID_MESSAGE | Malformed WebSocket message |
