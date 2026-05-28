'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TimeControlPicker } from '@/components/clock/TimeControlPicker';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type { TimeControlPreset } from '@/types';

export default function HomePage() {
  const router = useRouter();
  const [selectedTC, setSelectedTC] = useState<TimeControlPreset | null>(null);
  const [roomCode, setRoomCode] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleStartLocal = () => {
    if (!selectedTC) return;
    const tc = {
      initial: selectedTC.initial,
      increment: selectedTC.increment,
      delay: 0,
      type: 'FISCHER' as const,
    };
    const params = new URLSearchParams({
      initial: String(tc.initial),
      increment: String(tc.increment),
    });
    router.push(`/clock/local?${params}`);
  };

  const handleCreateRoom = async () => {
    if (!selectedTC) return;
    setIsCreating(true);
    try {
      const tc = {
        initial: selectedTC.initial,
        increment: selectedTC.increment,
        delay: 0,
        type: 'FISCHER',
      };
      const params = new URLSearchParams({
        initial: String(tc.initial),
        increment: String(tc.increment),
      });
      // For now, just go to local game with room-like UI
      router.push(`/clock/local?${params}`);
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinRoom = () => {
    if (!roomCode || roomCode.length < 6) return;
    router.push(`/clock/${roomCode.toUpperCase()}`);
  };

  return (
    <div className="min-h-screen bg-bg-page">
      {/* Header */}
      <header className="px-6 py-4 border-b border-[rgba(255,255,255,0.08)]">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-accent-primary rounded-md flex items-center justify-center text-lg">
              ♟
            </div>
            <h1 className="font-heading font-bold text-xl">Chess Clock</h1>
          </div>
          <button className="text-text-secondary hover:text-text-primary text-sm">
            Tournaments
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Time control section */}
        <section className="mb-8">
          <TimeControlPicker selected={selectedTC} onSelect={setSelectedTC} />

          <div className="mt-6">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={!selectedTC}
              onClick={handleStartLocal}
            >
              {selectedTC
                ? `Start Local Game — ${selectedTC.name}`
                : 'Select a Time Control'}
            </Button>
          </div>
        </section>

        {/* Divider */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[rgba(255,255,255,0.08)]" />
          </div>
          <div className="relative flex justify-center">
            <span className="px-4 bg-bg-page text-text-secondary text-sm">
              or play online
            </span>
          </div>
        </div>

        {/* Online section */}
        <section className="space-y-4">
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={handleCreateRoom}
              disabled={!selectedTC || isCreating}
            >
              {isCreating ? 'Creating...' : 'Create Room'}
            </Button>
            <div className="flex-1 flex gap-2">
              <Input
                placeholder="Room code"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="flex-1"
              />
              <Button
                variant="primary"
                onClick={handleJoinRoom}
                disabled={roomCode.length < 6}
              >
                Join
              </Button>
            </div>
          </div>

          {/* Public rooms placeholder */}
          <div>
            <div className="text-xs font-medium text-text-secondary uppercase tracking-wider mb-3">
              Public Rooms
            </div>
            <div className="space-y-2">
              <Card hoverable className="flex items-center justify-between">
                <div>
                  <div className="font-medium">No public rooms</div>
                  <div className="text-sm text-text-secondary">Create one above</div>
                </div>
              </Card>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
