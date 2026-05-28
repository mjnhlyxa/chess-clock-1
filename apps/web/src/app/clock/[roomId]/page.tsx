'use client';

import { use } from 'react';
import { ClockDisplay } from '@/components/clock/ClockDisplay';
import type { TimeControl } from '@/types';

interface PageProps {
  params: Promise<{ roomId: string }>;
}

export default function ClockRoomPage({ params }: PageProps) {
  const { roomId } = use(params);

  // For online rooms, we'd fetch the time control from the server
  // For now, using a default time control
  const timeControl: TimeControl = {
    initial: 300000, // 5 minutes
    increment: 0,
    delay: 0,
    type: 'FISCHER',
  };

  return (
    <ClockDisplay
      initialTimeControl={timeControl}
      isOnline
      roomCode={roomId}
    />
  );
}
