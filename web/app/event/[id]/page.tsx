'use client';

import { EventDetail } from '@/components/EventDetail';
import { ConnectWallet } from '@/components/ConnectWallet';
import { BlockchainTime } from '@/components/BlockchainTime';
import { ArrowLeft, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { use } from 'react';

export default function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const eventId = parseInt(id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-white" />
              </Link>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">SportsBetting</h1>
                  <p className="text-xs text-gray-400">Detalle del Evento</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <BlockchainTime />
              <ConnectWallet />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <EventDetail eventId={eventId} />
      </main>
    </div>
  );
}

