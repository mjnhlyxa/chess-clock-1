# Chess Clock — State Management Design

> **C4 Level**: 3 — State Management Components

## 1. State Categories

### 1.1 Server State (Persisted in MongoDB)
- Clock state (time remaining for each player, active player)
- Room state (players, status, settings)
- Game result
- Tournament data

### 1.2 Client State (In-Memory React)
- UI state (modals open, selected tab)
- WebSocket connection status
- Sound enabled/disabled
- Local time offset calculation

### 1.3 URL State
- Room code (shareability)
- Tournament ID

### 1.4 LocalStorage State
- Player anonymous ID (UUID v4)
- Preferred time controls
- Sound preferences
- Last 5 games for quick rematch

## 2. Clock State Machine

```
                    ┌──────────────┐
                    │   WAITING   │ (created, no start)
                    └──────┬───────┘
                           │ start()
                           ▼
                    ┌──────────────┐
              ┌─────│   RUNNING    │ (timer counting)
              │     └──────┬───────┘
              │            │ pause()
              │            ▼
              │     ┌──────────────┐
              │     │   PAUSED     │
              │     └──────┬───────┘
              │            │ resume()
              │            ▼
              │     ┌──────────────┐
              └────►│   RUNNING    │
                    └──────┬───────┘
                           │ switch() → 0 time
                           ▼
                    ┌──────────────┐
                    │  FINISHED    │ (flagged, game over)
                    └──────────────┘
```

## 3. State Management Implementation

### 3.1 Clock Engine (Pure TypeScript)
```typescript
// apps/web/lib/clock-engine.ts

export type ClockStatus = 'WAITING' | 'RUNNING' | 'PAUSED' | 'FINISHED';

export interface ClockState {
  activePlayer: 0 | 1 | null;  // 0=white, 1=black, null=not started
  whiteTimeMs: number;
  blackTimeMs: number;
  moveCount: number;
  lastSwitchMs: number | null;
  status: ClockStatus;
}

export interface TimeControl {
  initialMs: number;
  incrementMs: number;
  delayMs: number;          // Bronstein delay
  type: 'FISCHER' | 'BRONSTEIN' | 'SIMPLE';
}

export function createInitialClockState(tc: TimeControl): ClockState {
  return {
    activePlayer: null,
    whiteTimeMs: tc.initialMs,
    blackTimeMs: tc.initialMs,
    moveCount: 0,
    lastSwitchMs: null,
    status: 'WAITING',
  };
}

export function switchClock(state: ClockState, tc: TimeControl, nowMs: number): ClockState {
  if (state.status !== 'RUNNING') return state;

  const elapsed = nowMs - (state.lastSwitchMs ?? nowMs);
  const newState = { ...state };

  if (state.activePlayer === 0) {
    newState.blackTimeMs = Math.max(0, state.blackTimeMs - elapsed);
    newState.blackTimeMs += tc.incrementMs;
    newState.activePlayer = 1;
  } else {
    newState.whiteTimeMs = Math.max(0, state.whiteTimeMs - elapsed);
    newState.whiteTimeMs += tc.incrementMs;
    newState.activePlayer = 0;
  }

  newState.moveCount += 1;
  newState.lastSwitchMs = nowMs;

  return newState;
}

export function checkFlag(state: ClockState): boolean {
  if (state.activePlayer === 0) return state.whiteTimeMs <= 0;
  if (state.activePlayer === 1) return state.blackTimeMs <= 0;
  return false;
}
```

### 3.2 React Context for Clock
```typescript
// apps/web/contexts/ClockContext.tsx
'use client';
import { createContext, useContext, useReducer, useCallback } from 'react';
import { ClockState, TimeControl, switchClock, createInitialClockState } from '@/lib/clock-engine';

interface ClockContextValue {
  state: ClockState;
  timeControl: TimeControl;
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  switchActive: () => void;
  syncFromServer: (state: ClockState) => void;
}

const ClockContext = createContext<ClockContextValue | null>(null);

export function ClockProvider({ children, initialTC }: { children: React.ReactNode; initialTC: TimeControl }) {
  const [state, dispatch] = useReducer(clockReducer, createInitialClockState(initialTC));

  const start = useCallback(() => dispatch({ type: 'START' }), []);
  const pause = useCallback(() => dispatch({ type: 'PAUSE' }), []);
  const resume = useCallback(() => dispatch({ type: 'RESUME' }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET', timeControl: initialTC }), [initialTC]);
  const switchActive = useCallback(() => dispatch({ type: 'SWITCH', now: Date.now() }), []);
  const syncFromServer = useCallback((s: ClockState) => dispatch({ type: 'SYNC', state: s }), []);

  return (
    <ClockContext.Provider value={{ state, timeControl: initialTC, start, pause, resume, reset, switchActive, syncFromServer }}>
      {children}
    </ClockContext.Provider>
  );
}

function clockReducer(state: ClockState, action: any): ClockState {
  switch (action.type) {
    case 'START':
      return { ...state, status: 'RUNNING', lastSwitchMs: Date.now() };
    case 'PAUSE':
      return { ...state, status: 'PAUSED' };
    case 'RESUME':
      return { ...state, status: 'RUNNING', lastSwitchMs: Date.now() };
    case 'RESET':
      return createInitialClockState(action.timeControl);
    case 'SWITCH':
      // Import from clock-engine (simplified)
      return switchClock(state, {} as TimeControl, action.now);
    case 'SYNC':
      return action.state;
    default:
      return state;
  }
}
```

### 3.3 WebSocket State via React Query
```typescript
// apps/web/hooks/useWebSocketClock.ts
'use client';
import { useEffect, useRef, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export function useWebSocketClock(gameId: string, playerId: string) {
  const wsRef = useRef<WebSocket | null>(null);
  const queryClient = useQueryClient();

  const connect = useCallback(() => {
    const ws = new WebSocket(`wss://chess-clock.vercel.app/ws/clock/${gameId}?playerId=${playerId}`);

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === 'CLOCK_UPDATE') {
        queryClient.setQueryData(['game', gameId], (old: any) => ({
          ...old,
          clockState: msg.clockState,
        }));
      }
    };

    ws.onclose = () => {
      // Reconnect with backoff
      setTimeout(connect, 2000);
    };

    wsRef.current = ws;
  }, [gameId, playerId]);

  useEffect(() => {
    connect();
    return () => wsRef.current?.close();
  }, [connect]);

  const sendSwitch = useCallback(() => {
    wsRef.current?.send(JSON.stringify({
      type: 'SWITCH',
      playerId,
      timestamp: Date.now(),
    }));
  }, [playerId]);

  return { sendSwitch };
}
```

## 4. Data Flow

```
User taps zone
      │
      ▼
Local clock.switch() ──► Optimistic UI update
      │
      ▼
WebSocket send(SWITCH)
      │
      ▼
Server validates ──► Broadcasts CLOCK_UPDATE
      │
      ▼
All clients receive ──► Update React Query cache
      │
      ▼
UI re-renders with new time
```

## 5. Offline/Reconnect Handling

1. On disconnect: switch to polling (GET /api/games/{gameId} every 2s)
2. On reconnect: send SYNC_REQUEST via WebSocket
3. Server responds with full CLOCK_UPDATE
4. Resume WebSocket streaming
