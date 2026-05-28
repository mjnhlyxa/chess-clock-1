'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { PlayerZone } from '@/components/clock/PlayerZone';
import { ClockControls } from '@/components/clock/ClockControls';
import { GameResultOverlay } from '@/components/clock/GameResultOverlay';
import {
  createInitialClockState,
  startClock,
  switchClock,
  pauseClock,
  resumeClock,
  resetClock,
  checkFlag,
  formatTime,
} from '@/lib/clock-engine';
import { audio } from '@/lib/audio';
import { getSoundEnabled } from '@/lib/player';
import type { TimeControl, ClockState, GameResult } from '@/types';

interface ClockDisplayProps {
  initialTimeControl: TimeControl;
  isOnline?: boolean;
  roomCode?: string;
  playerId?: string;
  onSwitch?: (player: 0 | 1) => void;
  onPause?: () => void;
  onResume?: () => void;
  onReset?: () => void;
  serverClockState?: ClockState | null;
}

export function ClockDisplay({
  initialTimeControl,
  isOnline = false,
  playerId,
  serverClockState,
}: ClockDisplayProps) {
  const [clockState, setClockState] = useState<ClockState>(() =>
    createInitialClockState(initialTimeControl)
  );
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastTickRef = useRef<number>(Date.now());
  const [soundEnabled, setSoundEnabled] = useState(getSoundEnabled);

  // Sync with server state for online mode
  useEffect(() => {
    if (serverClockState) {
      setClockState(serverClockState);
    }
  }, [serverClockState]);

  // Initialize audio
  useEffect(() => {
    audio.init();
  }, []);

  // Local clock tick
  useEffect(() => {
    if (clockState.status !== 'RUNNING' || clockState.activePlayer === null) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    lastTickRef.current = Date.now();

    intervalRef.current = setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastTickRef.current;
      lastTickRef.current = now;

      setClockState((prev) => {
        if (prev.activePlayer === null) return prev;

        const newState = { ...prev };
        if (prev.activePlayer === 0) {
          newState.whiteTimeMs = Math.max(0, prev.whiteTimeMs - elapsed);
        } else {
          newState.blackTimeMs = Math.max(0, prev.blackTimeMs - elapsed);
        }

        // Check for flag
        const flagged = checkFlag(newState);
        if (flagged !== null) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          newState.status = 'FINISHED';

          if (soundEnabled) {
            audio.playFlag();
          }

          setGameResult({
            winner: flagged,
            reason: 'TIME',
            finalTimes: [newState.whiteTimeMs, newState.blackTimeMs],
          });
          setShowResult(true);
        }

        // Warning beep
        if (soundEnabled) {
          const currentTime =
            prev.activePlayer === 0 ? prev.whiteTimeMs : prev.blackTimeMs;
          const newTime =
            prev.activePlayer === 0
              ? newState.whiteTimeMs
              : newState.blackTimeMs;
          if (currentTime > 10000 && newTime <= 10000 && newTime > 0) {
            audio.playWarning();
          }
        }

        return newState;
      });
    }, 100);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [clockState.status, clockState.activePlayer, soundEnabled]);

  const handleZoneTap = useCallback(
    (player: 0 | 1) => {
      if (clockState.status === 'FINISHED' || showResult) return;

      setClockState((prev) => {
        if (prev.status === 'WAITING') {
          if (soundEnabled) audio.playSwitch();
          return startClock(prev, player, Date.now());
        }

        if (prev.status === 'RUNNING') {
          if (prev.activePlayer === player) {
            // Tapped same player, ignore
            return prev;
          }
          if (soundEnabled) audio.playSwitch();
          const newState = switchClock(prev, initialTimeControl, Date.now());

          // Check flag after switch
          const flagged = checkFlag(newState);
          if (flagged !== null) {
            newState.status = 'FINISHED';
            if (soundEnabled) audio.playFlag();
            setGameResult({
              winner: flagged,
              reason: 'TIME',
              finalTimes: [newState.whiteTimeMs, newState.blackTimeMs],
            });
            setShowResult(true);
          }

          return newState;
        }

        return prev;
      });
    },
    [clockState.status, showResult, initialTimeControl, soundEnabled]
  );

  const handlePause = useCallback(() => {
    if (clockState.status !== 'RUNNING') return;
    setClockState((prev) => pauseClock(prev, Date.now()));
  }, [clockState.status]);

  const handleResume = useCallback(() => {
    if (clockState.status !== 'PAUSED') return;
    setClockState((prev) => resumeClock(prev, Date.now()));
  }, [clockState.status]);

  const handleReset = useCallback(() => {
    setClockState(createInitialClockState(initialTimeControl));
    setShowResult(false);
    setGameResult(null);
  }, [initialTimeControl]);

  const handleRematch = useCallback(() => {
    handleReset();
  }, [handleReset]);

  const toggleSound = () => {
    const newValue = !soundEnabled;
    setSoundEnabled(newValue);
    localStorage.setItem('soundEnabled', String(newValue));
  };

  return (
    <div className="relative flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[rgba(255,255,255,0.08)]">
        <button
          onClick={() => window.history.back()}
          className="text-text-secondary hover:text-text-primary text-sm flex items-center gap-1"
        >
          ← Back
        </button>
        <h1 className="font-heading font-semibold">Chess Clock</h1>
        <button
          onClick={toggleSound}
          className="text-lg"
          aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
        >
          {soundEnabled ? '🔊' : '🔇'}
        </button>
      </div>

      {/* Clock zones */}
      <div className="flex-1 flex flex-col">
        <PlayerZone
          side="black"
          playerName="Black"
          isActive={clockState.activePlayer === 1 && clockState.status === 'RUNNING'}
          timeMs={clockState.blackTimeMs}
          moveCount={clockState.moveCount}
          status={clockState.status}
          onTap={() => handleZoneTap(1)}
          disabled={clockState.status === 'FINISHED'}
        />

        <ClockControls
          status={clockState.status}
          onPause={handlePause}
          onResume={handleResume}
          onReset={handleReset}
        />

        <PlayerZone
          side="white"
          playerName="White"
          isActive={clockState.activePlayer === 0 && clockState.status === 'RUNNING'}
          timeMs={clockState.whiteTimeMs}
          moveCount={clockState.moveCount}
          status={clockState.status}
          onTap={() => handleZoneTap(0)}
          disabled={clockState.status === 'FINISHED'}
        />
      </div>

      {/* Result overlay */}
      {showResult && gameResult && (
        <GameResultOverlay
          result={gameResult}
          finalTimes={gameResult.finalTimes || [clockState.whiteTimeMs, clockState.blackTimeMs]}
          playerNames={['White', 'Black']}
          onRematch={handleRematch}
          onExit={() => window.history.back()}
        />
      )}
    </div>
  );
}
