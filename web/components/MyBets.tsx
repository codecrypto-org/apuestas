'use client';

import { useAccount, useWriteContract, useWaitForTransactionReceipt, useBlock } from 'wagmi';
import { useUserBets, useBet, useCalculatePotentialWinnings } from '@/hooks/useBets';
import { useEvent } from '@/hooks/useEvents';
import { SPORTS_BETTING_ADDRESS, SPORTS_BETTING_ABI, EventStatus } from '@/lib/contract';
import { formatEth, formatAddress, isExpiredFromBlock } from '@/lib/utils';
import { Loader2, TrendingUp, X, CheckCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export function MyBets() {
  const { address, isConnected } = useAccount();
  const { data: betIds, isLoading } = useUserBets(address);

  if (!isConnected) {
    return (
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 text-center">
        <p className="text-gray-400">Conecta tu wallet para ver tus apuestas</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!betIds || !Array.isArray(betIds) || betIds.length === 0) {
    return (
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 text-center">
        <p className="text-gray-400">No tienes apuestas aún</p>
        <p className="text-gray-500 text-sm mt-2">
          ¡Explora los eventos y realiza tu primera apuesta!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-white mb-4">Mis Apuestas</h2>
      {betIds.map((betId) => (
        <BetItem key={betId.toString()} betId={betId} />
      ))}
    </div>
  );
}

function BetItem({ betId }: { betId: bigint }) {
  const { data: bet } = useBet(Number(betId));
  const { data: event } = useEvent(bet?.eventId ? Number(bet.eventId) : 0);
  const { data: potentialWinnings } = useCalculatePotentialWinnings(Number(betId));
  const { data: currentBlock } = useBlock({ query: { refetchInterval: 3000 } });
  const [actionType, setActionType] = useState<'withdraw' | 'cancel' | 'refund' | null>(null);

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  if (!bet || !event) {
    return (
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4">
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
      </div>
    );
  }

  const canWithdraw =
    event.status === EventStatus.Resolved &&
    event.winningOption === bet.option &&
    bet.amountWithdrawn === BigInt(0);

  const canCancel =
    event.status === EventStatus.Open &&
    !isExpiredFromBlock(event.bettingDeadline, currentBlock?.timestamp) &&
    bet.amountWithdrawn === BigInt(0);

  const canRefund = event.status === EventStatus.Cancelled && bet.amountWithdrawn === BigInt(0);

  const handleWithdraw = async () => {
    setActionType('withdraw');
    await writeContract({
      address: SPORTS_BETTING_ADDRESS,
      abi: SPORTS_BETTING_ABI,
      functionName: 'withdrawWinnings',
      args: [betId],
    });
  };

  const handleCancel = async () => {
    setActionType('cancel');
    await writeContract({
      address: SPORTS_BETTING_ADDRESS,
      abi: SPORTS_BETTING_ABI,
      functionName: 'cancelBet',
      args: [betId],
    });
  };

  const handleRefund = async () => {
    setActionType('refund');
    await writeContract({
      address: SPORTS_BETTING_ADDRESS,
      abi: SPORTS_BETTING_ABI,
      functionName: 'withdrawFromCancelledEvent',
      args: [betId],
    });
  };

  const isWinningBet = event.status === EventStatus.Resolved && event.winningOption === bet.option;
  const isLosingBet = event.status === EventStatus.Resolved && event.winningOption !== bet.option;
  const alreadyWithdrawn = bet.amountWithdrawn > BigInt(0);

  return (
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <Link
            href={`/event/${event.id}`}
            className="text-lg font-semibold text-white hover:text-blue-400 transition-colors"
          >
            {event.name}
          </Link>
          <p className="text-sm text-gray-400 mt-1">
            Apostaste por: <span className="text-white font-medium">{bet.option}</span>
          </p>
        </div>

        {/* Badge de estado */}
        {isWinningBet && !alreadyWithdrawn && (
          <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-medium rounded-full border border-green-500/30">
            ¡Ganaste!
          </span>
        )}
        {isWinningBet && alreadyWithdrawn && (
          <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs font-medium rounded-full border border-blue-500/30 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Cobrado
          </span>
        )}
        {isLosingBet && (
          <span className="px-3 py-1 bg-red-500/20 text-red-400 text-xs font-medium rounded-full border border-red-500/30">
            Perdiste
          </span>
        )}
        {event.status === EventStatus.Cancelled && !alreadyWithdrawn && (
          <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs font-medium rounded-full border border-yellow-500/30">
            Evento Cancelado
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-gray-400">Cantidad Apostada</p>
          <p className="text-lg font-semibold text-white">{formatEth(bet.amount)} ETH</p>
        </div>

        {isWinningBet && typeof potentialWinnings === 'bigint' && (
          <div>
            <p className="text-xs text-gray-400">Ganancias{alreadyWithdrawn ? ' (Cobradas)' : ''}</p>
            <p className="text-lg font-semibold text-green-400">
              {formatEth(potentialWinnings)} ETH
            </p>
          </div>
        )}
      </div>

      {/* Acciones */}
      {(canWithdraw || canCancel || canRefund) && (
        <div className="pt-4 border-t border-white/10">
          {isSuccess && (
            <div className="mb-3 bg-green-500/20 border border-green-500/30 text-green-400 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              ¡Operación exitosa!
            </div>
          )}

          <div className="flex gap-2">
            {canWithdraw && (
              <button
                onClick={handleWithdraw}
                disabled={isPending || isConfirming}
                className="flex-1 bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
              >
                {isPending && actionType === 'withdraw' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Confirmando...
                  </>
                ) : isConfirming && actionType === 'withdraw' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4" />
                    Retirar Ganancias
                  </>
                )}
              </button>
            )}

            {canCancel && (
              <button
                onClick={handleCancel}
                disabled={isPending || isConfirming}
                className="flex-1 bg-red-500/20 hover:bg-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed text-red-400 px-4 py-2 rounded-lg transition-colors font-medium flex items-center justify-center gap-2 border border-red-500/30"
              >
                {isPending && actionType === 'cancel' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Confirmando...
                  </>
                ) : isConfirming && actionType === 'cancel' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Cancelando...
                  </>
                ) : (
                  <>
                    <X className="w-4 h-4" />
                    Cancelar Apuesta
                  </>
                )}
              </button>
            )}

            {canRefund && (
              <button
                onClick={handleRefund}
                disabled={isPending || isConfirming}
                className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
              >
                {isPending && actionType === 'refund' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Confirmando...
                  </>
                ) : isConfirming && actionType === 'refund' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4" />
                    Retirar Reembolso
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

