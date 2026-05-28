# Chess Clock — Real-time Communication Design

> **C4 Level**: 3 — Real-time Component Design

## 1. Approach: WebSocket Primary + Polling Fallback

### 1.1 Primary: WebSocket
- Latency target: < 50ms clock sync
- Used for: clock switch, pause, resume, game over
- Connection: `wss://chess-clock.vercel.app/ws/clock/{roomId}`

### 1.2 Fallback: REST Polling
- Interval: 2 seconds
- Triggered: when WebSocket disconnects
- Endpoint: `GET /api/games/{gameId}`

## 2. WebSocket Message Flow

### 2.1 Connection Lifecycle
```
Client connects WS ──► Server sends SYNC_RESPONSE ──► Client enters play loop
        │
        ▼
Client sends SWITCH ──► Server validates ──► Server broadcasts CLOCK_UPDATE ──► All clients update
        │
        ▼
Game ends ──► Server broadcasts GAME_OVER ──► Client shows result
        │
        ▼
Client disconnects ──► Server cleans up after 30s timeout
```

### 2.2 Heartbeat / Keep-Alive
- Server sends `PING` every 15 seconds
- Client must respond with `PONG` within 5 seconds
- If no PONG, server marks player as disconnected

## 3. Clock Drift Compensation

### 3.1 Problem
- Client timers run on local JS (setInterval)
- Over time, client clocks drift from each other and server
- Drift of > 500ms becomes noticeable and unfair

### 3.2 Solution: Server-Authoritative Time
1. Server records `last_switch` timestamp (Unix ms)
2. Server calculates current time: `initial_time - elapsed_since_last_switch + increments`
3. Client sends intent (tap), server applies and broadcasts authoritative state
4. Client never calculates time itself — only renders what server sends

### 3.3 Client-Side Rendering
```typescript
// Client only does local countdown display between server updates
// But always trusts server's absolute values

function renderTimer(serverState: ClockState) {
  const now = Date.now();
  const elapsed = now - new Date(serverState.lastSwitch).getTime();

  if (serverState.activePlayer === 0) {
    // White is running — subtract elapsed
    const displayMs = serverState.whiteTimeMs - elapsed;
    return formatTime(displayMs);
  } else if (serverState.activePlayer === 1) {
    const displayMs = serverState.blackTimeMs - elapsed;
    return formatTime(displayMs);
  } else {
    return formatTime(serverState.whiteTimeMs); // Show full time if not started
  }
}
```

## 4. Conflict Resolution

### 4.1 Double-Tap Prevention
- Client debounces taps: ignore taps within 100ms of each other
- Server checks: if `now - last_switch < 200ms`, reject switch

### 4.2 Out-of-Order Messages
- Server assigns monotonic sequence number to each clock update
- Client discards updates with sequence < current

### 4.3 Reconnect During Active Game
1. Client reconnects WebSocket
2. Server detects same playerId reconnecting
3. Server sends full SYNC_RESPONSE with current clock state
4. Client resumes from server state (does not try to replay missed events)

## 5. Scalability Considerations

### 5.1 Connection Limits
- Max 4 connections per room (2 players + 2 spectators/organizers)
- Room registry in memory (FastAPI app state) + MongoDB for persistence

### 5.2 Horizontal Scaling
- WebSocket connections sticky to single server (no pub/sub needed for 1-room games)
- For tournament mode: use Redis pub/sub for cross-server message broadcast
- Fallback: tournament games fall back to polling if WebSocket unavailable

## 6. Security

- Room code is 6-char uppercase alphanumeric (2.1 billion combinations)
- Player ID (UUID) validated on every WebSocket message
- Server rate-limits: max 10 switch events per second per player
- No sensitive data transmitted — only clock state and player names
