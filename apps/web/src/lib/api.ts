import type { Room, Game, TimeControl, Tournament } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  return res.json();
}

// Room APIs
export async function createRoom(
  name: string,
  isPrivate: boolean = false
): Promise<Room> {
  return fetchApi<Room>('/api/rooms', {
    method: 'POST',
    body: JSON.stringify({ name, isPrivate }),
  });
}

export async function getRoom(codeOrId: string): Promise<Room> {
  return fetchApi<Room>(`/api/rooms/${codeOrId}`);
}

export async function getPublicRooms(): Promise<Room[]> {
  const data = await fetchApi<{ rooms: Room[] }>('/api/rooms');
  return data.rooms;
}

export async function joinRoom(
  roomId: string,
  playerId: string,
  playerName: string
): Promise<Room> {
  return fetchApi<Room>(`/api/rooms/${roomId}/join`, {
    method: 'POST',
    body: JSON.stringify({ playerId, playerName }),
  });
}

// Game APIs
export async function createGame(
  roomId: string,
  playerId: string,
  playerName: string,
  timeControl: TimeControl
): Promise<Game> {
  return fetchApi<Game>('/api/games', {
    method: 'POST',
    body: JSON.stringify({ roomId, playerId, playerName, timeControl }),
  });
}

export async function getGame(gameId: string): Promise<Game> {
  return fetchApi<Game>(`/api/games/${gameId}`);
}

export async function switchGame(
  gameId: string,
  playerId: string
): Promise<{ success: boolean; clockState: Game['clockState'] }> {
  return fetchApi(`/api/games/${gameId}/switch`, {
    method: 'POST',
    body: JSON.stringify({ playerId }),
  });
}

export async function pauseGame(
  gameId: string,
  playerId: string
): Promise<{ success: boolean; clockState: Game['clockState'] }> {
  return fetchApi(`/api/games/${gameId}/pause`, {
    method: 'POST',
    body: JSON.stringify({ playerId }),
  });
}

export async function resumeGame(
  gameId: string,
  playerId: string
): Promise<{ success: boolean; clockState: Game['clockState'] }> {
  return fetchApi(`/api/games/${gameId}/resume`, {
    method: 'POST',
    body: JSON.stringify({ playerId }),
  });
}

export async function flagGame(
  gameId: string,
  playerId: string
): Promise<{ success: boolean; result: Game['result'] }> {
  return fetchApi(`/api/games/${gameId}/flag`, {
    method: 'POST',
    body: JSON.stringify({ playerId }),
  });
}

export async function resetGame(
  gameId: string
): Promise<{ success: boolean }> {
  return fetchApi(`/api/games/${gameId}/reset`, {
    method: 'POST',
  });
}

// Tournament APIs
export async function createTournament(
  name: string,
  organizerId: string,
  timeControl: TimeControl,
  format: 'SWISS' | 'ROUND_ROBIN' = 'SWISS',
  maxPlayers: number = 20
): Promise<Tournament> {
  return fetchApi<Tournament>('/api/tournaments', {
    method: 'POST',
    body: JSON.stringify({
      name,
      organizerId,
      timeControl,
      format,
      maxPlayers,
    }),
  });
}

export async function getTournament(tournamentId: string): Promise<Tournament> {
  return fetchApi<Tournament>(`/api/tournaments/${tournamentId}`);
}

export async function getPublicTournaments(): Promise<Tournament[]> {
  const data = await fetchApi<{ tournaments: Tournament[] }>('/api/tournaments');
  return data.tournaments;
}

export async function registerTournament(
  tournamentId: string,
  playerId: string,
  playerName: string
): Promise<{ success: boolean }> {
  return fetchApi(`/api/tournaments/${tournamentId}/register`, {
    method: 'POST',
    body: JSON.stringify({ playerId, playerName }),
  });
}

export async function startTournament(
  tournamentId: string,
  organizerId: string
): Promise<{ success: boolean; rounds: Tournament['rounds'] }> {
  return fetchApi(`/api/tournaments/${tournamentId}/start`, {
    method: 'POST',
    body: JSON.stringify({ organizerId }),
  });
}
