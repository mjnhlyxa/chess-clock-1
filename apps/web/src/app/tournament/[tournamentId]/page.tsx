'use client';

import { use } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';

interface PageProps {
  params: Promise<{ tournamentId: string }>;
}

export default function TournamentPage({ params }: PageProps) {
  const { tournamentId } = use(params);

  return (
    <div className="min-h-screen bg-bg-page">
      <header className="px-6 py-4 border-b border-[rgba(255,255,255,0.08)]">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Link href="/tournament" className="text-text-secondary hover:text-text-primary">
            ← Back
          </Link>
          <h1 className="font-heading font-bold text-lg">Tournament</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-bg-surface-elevated rounded-lg p-8 text-center">
          <div className="text-4xl mb-4">🏆</div>
          <h2 className="text-2xl font-heading font-bold mb-2">
            Tournament Mode
          </h2>
          <p className="text-text-secondary mb-6">
            Tournament features are coming soon. Room ID: {tournamentId}
          </p>
          <Link
            href="/"
            className="inline-block bg-accent-primary text-white font-heading font-semibold px-6 py-2 rounded-md hover:bg-[#d63a52] transition-colors"
          >
            Back to Lobby
          </Link>
        </div>
      </main>
    </div>
  );
}
