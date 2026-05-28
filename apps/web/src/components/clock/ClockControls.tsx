'use client';

import { Button } from '@/components/ui/Button';
import type { ClockStatus } from '@/types';

interface ClockControlsProps {
  status: ClockStatus;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
}

export function ClockControls({
  status,
  onPause,
  onResume,
  onReset,
}: ClockControlsProps) {
  return (
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex gap-3">
      {status === 'WAITING' || status === 'FINISHED' ? (
        <span className="text-text-secondary text-sm bg-bg-surface-elevated px-4 py-2 rounded-full border border-[rgba(255,255,255,0.08)]">
          Tap to start
        </span>
      ) : status === 'RUNNING' ? (
        <Button variant="secondary" size="md" onClick={onPause}>
          Pause
        </Button>
      ) : status === 'PAUSED' ? (
        <Button variant="primary" size="md" onClick={onResume}>
          Resume
        </Button>
      ) : null}

      {(status === 'RUNNING' || status === 'PAUSED') && (
        <Button variant="ghost" size="md" onClick={onReset}>
          Reset
        </Button>
      )}
    </div>
  );
}
