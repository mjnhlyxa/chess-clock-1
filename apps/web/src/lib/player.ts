import { v4 as uuidv4 } from 'uuid';

export function getOrCreatePlayerId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('playerId');
  if (!id) {
    id = uuidv4();
    localStorage.setItem('playerId', id);
  }
  return id;
}

export function getPlayerName(): string {
  if (typeof window === 'undefined') return 'Anonymous';
  return localStorage.getItem('playerName') || 'Anonymous';
}

export function setPlayerName(name: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('playerName', name);
}

export function getSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const stored = localStorage.getItem('soundEnabled');
  return stored !== 'false';
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('soundEnabled', String(enabled));
}
