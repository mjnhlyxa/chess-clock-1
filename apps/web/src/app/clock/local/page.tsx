'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { ClockDisplay } from '@/components/clock/ClockDisplay';
import type { TimeControl } from '@/types';

function LocalClockContent() {
  const searchParams = useSearchParams();

  const initial = parseInt(searchParams.get('initial') || '300000', 10);
  const increment = parseInt(searchParams.get('increment') || '0', 10);

  const timeControl: TimeControl = {
    initial,
    increment,
    delay: 0,
    type: 'FISCHER',
  };

  return <ClockDisplay initialTimeControl={timeControl} />;
}

export default function LocalClockPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg-page" />}>
      <LocalClockContent />
    </Suspense>
  );
}
