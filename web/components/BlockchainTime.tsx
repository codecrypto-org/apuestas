'use client';

import { useBlock, useBlockNumber } from 'wagmi';
import { formatTimestamp } from '@/lib/utils';
import { Clock, RefreshCw } from 'lucide-react';
import { useState } from 'react';

/**
 * Componente que muestra el tiempo actual de la blockchain
 * Se actualiza automáticamente cada 2 segundos
 */
export function BlockchainTime() {
  const { data: blockNumber } = useBlockNumber({ watch: true });
  const { data: currentBlock, refetch } = useBlock({ 
    query: { 
      refetchInterval: 2000, // Actualizar cada 2 segundos
    } 
  });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  if (!currentBlock) {
    return (
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg px-4 py-2 flex items-center gap-2">
        <Clock className="w-4 h-4 text-gray-400 animate-pulse" />
        <span className="text-sm text-gray-400">Conectando...</span>
      </div>
    );
  }

  const blockDate = new Date(Number(currentBlock.timestamp) * 1000);
  const formattedDate = blockDate.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const formattedTime = blockDate.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 backdrop-blur-sm border border-purple-500/20 rounded-lg px-4 py-2.5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-purple-400" />
          <div className="flex flex-col">
            <span className="text-xs text-gray-400">Tiempo Blockchain</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">
                {formattedDate}
              </span>
              <span className="text-purple-400">•</span>
              <span className="text-sm font-semibold text-purple-400">
                {formattedTime}
              </span>
            </div>
            <span className="text-xs text-gray-500 font-mono">
              TS: {currentBlock.timestamp.toString()}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-xs text-gray-400">Bloque</span>
            <span className="text-lg font-mono font-bold text-purple-400">
              #{blockNumber?.toString()}
            </span>
          </div>

          <button
            onClick={handleRefresh}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            title="Refrescar datos de blockchain"
          >
            <RefreshCw 
              className={`w-5 h-5 text-gray-400 hover:text-white transition-all ${
                isRefreshing ? 'animate-spin' : ''
              }`} 
            />
          </button>
        </div>
      </div>
    </div>
  );
}

