'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function TournamentListPage() {
  return (
    <div className="min-h-screen bg-bg-page">
      <header className="px-6 py-4 border-b border-[rgba(255,255,255,0.08)]">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-text-secondary hover:text-text-primary"
          >
            ← Back to Lobby
          </Link>
          <h1 className="font-heading font-bold text-xl">Tournaments</h1>
          <div className="w-20" />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="text-center mb-8">
          <div className="text-4xl mb-4">🏆</div>
          <h2 className="text-2xl font-heading font-bold mb-2">
            Chess Tournaments
          </h2>
          <p className="text-text-secondary">
            Compete in Swiss or Round Robin tournaments
          </p>
        </div>

        <div className="space-y-4">
          <Card className="text-center py-8">
            <p className="text-text-secondary mb-4">
              No active tournaments
            </p>
            <p className="text-sm text-text-secondary">
              Tournament mode coming soon
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
