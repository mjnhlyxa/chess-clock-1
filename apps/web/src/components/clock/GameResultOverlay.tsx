'use client';

import { formatTime } from '@/lib/clock-engine';
import type { GameResult } from '@/types';

interface GameResultOverlayProps {
  result: GameResult | null;
  finalTimes: [number, number];
  playerNames: [string, string];
  onRematch: () => void;
  onExit: () => void;
}

export function GameResultOverlay({
  result,
  finalTimes,
  playerNames,
  onRematch,
  onExit,
}: GameResultOverlayProps) {
  if (!result) return null;

  const winnerText =
    result.winner === null
      ? 'Draw'
      : result.winner === 0
      ? `${playerNames[0]} wins`
      : `${playerNames[1]} wins`;

  const reasonText =
    result.reason === 'TIME'
      ? 'on time'
      : result.reason === 'RESIGN'
      ? 'by resignation'
      : result.reason === 'DRAW'
      ? 'draw agreed'
      : '';

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-bg-surface-elevated rounded-lg p-8 sm:p-12 text-center max-w-sm w-full mx-4">
        <div className="text-xs font-medium text-text-secondary uppercase tracking-widest mb-4">
          Game Over
        </div>

        <div
          className={`text-2xl sm:text-3xl font-heading font-bold mb-2 ${
            result.winner === 0
              ? 'text-clock-white-bg'
              : result.winner === 1
              ? 'text-text-primary'
              : 'text-text-secondary'
          }`}
          style={
            result.winner === 0
              ? { textShadow: '1px 1px 2px rgba(0,0,0,0.3)' }
              : undefined
          }
        >
          {winnerText}
        </div>

        <div className="text-text-secondary mb-6">{reasonText}</div>

        <div className="font-mono text-lg text-text-secondary mb-8">
          {formatTime(finalTimes[0])} vs {formatTime(finalTimes[1])}
        </div>

        <button
          onClick={onRematch}
          className="w-full bg-accent-primary text-white font-heading font-semibold py-3 px-6 rounded-md hover:bg-[#d63a52] transition-colors mb-3"
        >
          Rematch
        </button>

        <button
          onClick={onExit}
          className="w-full bg-transparent text-text-secondary font-medium py-2 px-4 rounded-md border border-[rgba(255,255,255,0.08)] hover:text-text-primary hover:bg-[rgba(255,255,255,0.06)] transition-colors"
        >
          Exit to Lobby
        </button>
      </div>
    </div>
  );
}
