'use client';

import { Event, EventStatus, getEventStatusText, getEventStatusColor } from '@/lib/contract';
import { formatEth, formatTimestamp, getTimeRemainingFromBlock, isExpiredFromBlock } from '@/lib/utils';
import { Calendar, Users, TrendingUp, Clock, PlayCircle, StopCircle } from 'lucide-react';
import Link from 'next/link';
import { useBlockNumber, useBlock } from 'wagmi';

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  const statusColor = getEventStatusColor(event.status);
  const { data: blockNumber } = useBlockNumber({ watch: true });
  const { data: currentBlock } = useBlock({ query: { refetchInterval: 3000 } });
  
  const expired = isExpiredFromBlock(event.bettingDeadline, currentBlock?.timestamp);
  const timeRemaining = getTimeRemainingFromBlock(event.bettingDeadline, currentBlock?.timestamp);

  const statusBgColors: Record<string, string> = {
    green: 'bg-green-500/20 text-green-400 border-green-500/30',
    yellow: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    blue: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    red: 'bg-red-500/20 text-red-400 border-red-500/30',
    gray: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  };

  return (
    <Link href={`/event/${event.id}`}>
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer group">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">
            {event.name}
          </h3>
          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusBgColors[statusColor]}`}>
            {getEventStatusText(event.status)}
          </span>
        </div>

        {/* Description */}
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
          {event.description}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-400" />
            <div>
              <p className="text-xs text-gray-400">Pool Total</p>
              <p className="text-sm font-semibold text-white">
                {formatEth(event.totalPool)} ETH
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-400" />
            <div>
              <p className="text-xs text-gray-400">Opciones</p>
              <p className="text-sm font-semibold text-white">
                {event.options.length}
              </p>
            </div>
          </div>
        </div>

        {/* Fechas */}
        <div className="space-y-2 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 text-xs">
            <PlayCircle className="w-3 h-3 text-blue-400" />
            <span className="text-gray-400">Inicio:</span>
            <span className="text-white">{formatTimestamp(event.createdAt)}</span>
          </div>
          
          <div className="flex items-center gap-2 text-xs">
            <StopCircle className="w-3 h-3 text-orange-400" />
            <span className="text-gray-400">Cierre apuestas:</span>
            <span className="text-white">{formatTimestamp(event.bettingDeadline)}</span>
          </div>

          {currentBlock && (
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-xs">
                <Clock className="w-3 h-3 text-purple-400" />
                <span className="text-gray-400">Blockchain:</span>
                <span className="text-white font-medium">{formatTimestamp(currentBlock.timestamp)}</span>
              </div>
              <div className="flex items-center gap-2 text-xs pl-5">
                <span className="text-gray-500">Bloque #{blockNumber?.toString()}</span>
                <span className="text-gray-500">•</span>
                <span className="text-gray-500">TS: {currentBlock.timestamp.toString()}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 text-sm">
              {expired ? (
                <>
                  <Clock className="w-4 h-4 text-red-400" />
                  <span className="text-red-400 font-semibold">Expirado</span>
                </>
              ) : (
                <>
                  <Calendar className="w-4 h-4 text-green-400" />
                  <span className="text-green-400 font-semibold">
                    {timeRemaining}
                  </span>
                </>
              )}
            </div>

            {event.status === EventStatus.Resolved && (
              <div className="text-sm">
                <span className="text-gray-400">🏆 </span>
                <span className="text-green-400 font-medium">
                  {event.winningOption}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

