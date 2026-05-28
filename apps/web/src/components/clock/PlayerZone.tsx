'use client';

import { clsx } from 'clsx';
import { TimerDisplay } from './TimerDisplay';
import type { ClockStatus } from '@/types';

interface PlayerZoneProps {
  side: 'white' | 'black';
  playerName: string;
  isActive: boolean;
  timeMs: number;
  moveCount: number;
  status: ClockStatus;
  onTap: () => void;
  disabled?: boolean;
}

export function PlayerZone({
  side,
  playerName,
  isActive,
  timeMs,
  moveCount,
  status,
  onTap,
  disabled,
}: PlayerZoneProps) {
  const isWarning = timeMs > 0 && timeMs <= 30000;
  const isCritical = timeMs > 0 && timeMs <= 10000;

  const isDarkBg = side === 'black';

  return (
    <button
      onClick={disabled ? undefined : onTap}
      disabled={disabled}
      className={clsx(
        'relative flex flex-col items-center justify-center flex-1 min-h-[200px] w-full transition-all duration-200',
        'focus:outline-none',
        isDarkBg
          ? 'bg-clock-black-bg text-clock-black-text'
          : 'bg-clock-white-bg text-clock-white-text',
        isActive && !disabled && 'shadow-glow',
        isCritical && isActive && 'pulse-critical',
        disabled && 'opacity-60 cursor-not-allowed'
      )}
      style={{
        boxShadow: isActive && !disabled ? 'inset 0 0 0 4px var(--accent-primary), 0 0 20px rgba(233, 69, 96, 0.4)' : undefined,
      }}
    >
      {/* Active dot */}
      {isActive && !disabled && (
        <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-timer-running" />
      )}

      {/* Player name */}
      <div className="text-base sm:text-lg font-medium opacity-80 mb-2">
        {playerName}
      </div>

      {/* Timer */}
      <TimerDisplay
        timeMs={timeMs}
        isActive={isActive}
        status={status}
        side={side}
      />

      {/* Move count */}
      <div className="text-sm sm:text-base opacity-60 mt-2">
        Moves: {moveCount}
      </div>
    </button>
  );
}
