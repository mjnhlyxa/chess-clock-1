import type { ClockState, TimeControl, ClockStatus } from '@/types';

export function createInitialClockState(tc: TimeControl): ClockState {
  return {
    activePlayer: null,
    whiteTimeMs: tc.initial,
    blackTimeMs: tc.initial,
    moveCount: 0,
    lastSwitchMs: null,
    status: 'WAITING',
  };
}

export function startClock(state: ClockState, player: 0 | 1, nowMs: number): ClockState {
  if (state.status !== 'WAITING') return state;
  return {
    ...state,
    activePlayer: player,
    lastSwitchMs: nowMs,
    status: 'RUNNING',
  };
}

export function switchClock(
  state: ClockState,
  tc: TimeControl,
  nowMs: number
): ClockState {
  if (state.status !== 'RUNNING' || state.activePlayer === null) return state;

  const elapsed = nowMs - (state.lastSwitchMs ?? nowMs);
  let newState = { ...state };

  if (state.activePlayer === 0) {
    newState.whiteTimeMs = Math.max(0, state.whiteTimeMs - elapsed);
    if (tc.type === 'FISCHER') {
      newState.whiteTimeMs += tc.increment;
    }
    newState.activePlayer = 1;
  } else {
    newState.blackTimeMs = Math.max(0, state.blackTimeMs - elapsed);
    if (tc.type === 'FISCHER') {
      newState.blackTimeMs += tc.increment;
    }
    newState.activePlayer = 0;
  }

  newState.moveCount += 1;
  newState.lastSwitchMs = nowMs;

  return newState;
}

export function pauseClock(state: ClockState, nowMs: number): ClockState {
  if (state.status !== 'RUNNING' || state.activePlayer === null) return state;

  const elapsed = nowMs - (state.lastSwitchMs ?? nowMs);
  let newState = { ...state };

  if (state.activePlayer === 0) {
    newState.whiteTimeMs = Math.max(0, state.whiteTimeMs - elapsed);
  } else {
    newState.blackTimeMs = Math.max(0, state.blackTimeMs - elapsed);
  }

  newState.status = 'PAUSED';
  return newState;
}

export function resumeClock(state: ClockState, nowMs: number): ClockState {
  if (state.status !== 'PAUSED') return state;
  return {
    ...state,
    status: 'RUNNING',
    lastSwitchMs: nowMs,
  };
}

export function resetClock(state: ClockState, tc: TimeControl): ClockState {
  return createInitialClockState(tc);
}

export function checkFlag(state: ClockState): 0 | 1 | null {
  if (state.activePlayer === 0 && state.whiteTimeMs <= 0) return 0;
  if (state.activePlayer === 1 && state.blackTimeMs <= 0) return 1;
  return null;
}

export function formatTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export function formatTimeWithTenths(ms: number): string {
  const totalSeconds = Math.max(0, ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const tenths = Math.floor((totalSeconds * 10) % 10);

  if (minutes > 0) {
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${seconds}:${tenths}`;
}

export function isWarningState(ms: number): boolean {
  return ms > 0 && ms <= 30000;
}

export function isCriticalState(ms: number): boolean {
  return ms > 0 && ms <= 10000;
}

export const TIME_CONTROL_PRESETS: { id: string; name: string; initial: number; increment: number }[] = [
  { id: 'bullet-1', name: '1+0', initial: 60000, increment: 0 },
  { id: 'blitz-1', name: '3+0', initial: 180000, increment: 0 },
  { id: 'blitz-2', name: '5+0', initial: 300000, increment: 0 },
  { id: 'blitz-3', name: '5+3', initial: 300000, increment: 3000 },
  { id: 'rapid-1', name: '10+0', initial: 600000, increment: 0 },
  { id: 'rapid-2', name: '15+10', initial: 900000, increment: 10000 },
  { id: 'classical-1', name: '30+0', initial: 1800000, increment: 0 },
  { id: 'classical-2', name: '30+20', initial: 1800000, increment: 20000 },
];
