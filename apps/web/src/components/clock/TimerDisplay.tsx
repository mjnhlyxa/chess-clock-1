'use client';

import { clsx } from 'clsx';
import { formatTime } from '@/lib/clock-engine';
import type { ClockStatus } from '@/types';

interface TimerDisplayProps {
  timeMs: number;
  isActive: boolean;
  status: ClockStatus;
  side: 'white' | 'black';
}

export function TimerDisplay({ timeMs, isActive, status, side }: TimerDisplayProps) {
  const isWarning = timeMs > 0 && timeMs <= 30000;
  const isCritical = timeMs > 0 && timeMs <= 10000;
  const isPaused = status === 'PAUSED';

  const isDarkBg = side === 'black';

  return (
    <div className="relative flex items-center justify-center">
      <div
        className={clsx(
          'font-mono font-bold transition-colors duration-200',
          'text-[4rem] sm:text-[5rem] md:text-[6rem] lg:text-[7rem]',
          isCritical && isActive && 'text-timer-critical pulse-critical',
          isWarning && isActive && !isCritical && 'text-timer-warning',
          !isActive && !isPaused && (isDarkBg ? 'text-clock-black-text' : 'text-clock-white-text'),
          isPaused && 'text-timer-paused'
        )}
      >
        {formatTime(timeMs)}
      </div>
      {isActive && !isPaused && (
        <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-timer-running" />
      )}
      {isPaused && (
        <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-timer-paused" />
      )}
    </div>
  );
}
