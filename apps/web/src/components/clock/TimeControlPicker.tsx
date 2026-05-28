'use client';

import { clsx } from 'clsx';
import { TIME_CONTROL_PRESETS } from '@/lib/clock-engine';
import type { TimeControlPreset } from '@/types';

interface TimeControlPickerProps {
  selected: TimeControlPreset | null;
  onSelect: (preset: TimeControlPreset) => void;
}

export function TimeControlPicker({ selected, onSelect }: TimeControlPickerProps) {
  const getLabel = (initial: number): string => {
    if (initial < 120000) return 'Bullet';
    if (initial < 300000) return 'Blitz';
    if (initial < 600000) return 'Rapid';
    return 'Classical';
  };

  return (
    <div>
      <div className="text-xs font-medium text-text-secondary uppercase tracking-wider mb-3">
        Time Control
      </div>
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {TIME_CONTROL_PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => onSelect(preset)}
            className={clsx(
              'flex flex-col items-center justify-center p-3 rounded-md border-2 transition-all duration-200',
              selected?.id === preset.id
                ? 'border-accent-primary bg-[rgba(233,69,96,0.15)]'
                : 'border-[rgba(255,255,255,0.08)] bg-bg-surface-elevated hover:border-[rgba(233,69,96,0.4)] hover:bg-[rgba(233,69,96,0.08)]'
            )}
          >
            <span
              className={clsx(
                'font-heading font-semibold text-base sm:text-lg',
                selected?.id === preset.id ? 'text-accent-primary' : 'text-text-primary'
              )}
            >
              {preset.name}
            </span>
            <span className="text-[10px] sm:text-xs text-text-secondary mt-0.5">
              {getLabel(preset.initial)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
