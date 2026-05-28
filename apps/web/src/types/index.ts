// Time control types
export type TimeControlType = 'FISCHER' | 'BRONSTEIN' | 'SIMPLE';

export interface TimeControl {
  initial: number;    // milliseconds
  increment: number;  // milliseconds
  delay: number;      // Bronstein delay in ms
  type: TimeControlType;
}

export interface TimeControlPreset {
  id: string;
  name: string;
  initial: number;    // milliseconds
  increment: number;  // milliseconds
}

// Clock state types
export type ClockStatus = 'WAITING' | 'RUNNING' | 'PAUSED' | 'FINISHED';

export interface ClockState {
  activePlayer: 0 | 1 | null;  // 0=white, 1=black, null=not started
  whiteTimeMs: number;
  blackTimeMs: number;
  moveCount: number;
  lastSwitchMs: number | null;
  status: ClockStatus;
}

// Player types
export interface Player {
  id: string;
  name: string;
  isWhite: boolean | null;
  connected: boolean;
}

// Room types
export type RoomStatus = 'WAITING' | 'PLAYING' | 'CLOSED';

export interface Room {
  id: string;
  name: string;
  code: string;
  isPrivate: boolean;
  players: Player[];
  gameId: string | null;
  status: RoomStatus;
  timeControl?: TimeControl;
}

// Game types
export interface Game {
  id: string;
  roomId: string;
  timeControl: TimeControl;
  players: Player[];
  clockState: ClockState;
  result: GameResult | null;
  createdAt: string;
  updatedAt: string;
}

export interface GameResult {
  winner: 0 | 1 | null;  // 0=white, 1=black, null=draw
  reason: 'TIME' | 'RESIGN' | 'ABORT' | 'DRAW';
  finalTimes?: [number, number];
}

// Tournament types
export type TournamentStatus = 'REGISTRATION' | 'IN_PROGRESS' | 'COMPLETED';
export type TournamentFormat = 'SWISS' | 'ROUND_ROBIN';

export interface TournamentPlayer {
  id: string;
  name: string;
  rating: number;
  score: number;
  status: 'REGISTERED' | 'ACTIVE' | 'ELIMINATED';
  gamesPlayed: number;
}

export interface Pairing {
  white: { id: string; name: string };
  black: { id: string; name: string };
  result: { winner: 0 | 1; reason: string } | null;
  gameId: string | null;
}

export interface Round {
  roundNumber: number;
  pairings: Pairing[];
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface Tournament {
  id: string;
  name: string;
  code: string;
  organizerId: string;
  timeControl: TimeControl;
  format: TournamentFormat;
  maxPlayers: number;
  players: TournamentPlayer[];
  rounds: Round[];
  status: TournamentStatus;
  createdAt: string;
}

// WebSocket message types
export type WSMessageType =
  | 'SWITCH'
  | 'PAUSE'
  | 'RESUME'
  | 'SYNC_REQUEST'
  | 'SYNC_RESPONSE'
  | 'CLOCK_UPDATE'
  | 'PLAYER_JOINED'
  | 'PLAYER_LEFT'
  | 'GAME_OVER'
  | 'ERROR'
  | 'PING'
  | 'PONG';

export interface WSMessage {
  type: WSMessageType;
  [key: string]: unknown;
}
