'use client';

import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt, useAccount, useBlockNumber, useBlock } from 'wagmi';
import { useEvent, useOptionTotal, useIsEventCreator } from '@/hooks/useEvents';
import { SPORTS_BETTING_ADDRESS, SPORTS_BETTING_ABI, EventStatus, getEventStatusText } from '@/lib/contract';
import { formatEth, formatTimestamp, getTimeRemainingFromBlock, isExpiredFromBlock, calculatePercentage, parseEthValue } from '@/lib/utils';
import { Calendar, TrendingUp, User, Loader2, CheckCircle, Lock, XCircle, Award, Clock, PlayCircle, StopCircle } from 'lucide-react';
import Link from 'next/link';

interface EventDetailProps {
  eventId: number;
}

export function EventDetail({ eventId }: EventDetailProps) {
  const { data: event, isLoading, refetch } = useEvent(eventId);
  const { isConnected } = useAccount();
  const isCreator = useIsEventCreator(event);
  const { data: blockNumber } = useBlockNumber({ watch: true });
  const { data: currentBlock } = useBlock({ query: { refetchInterval: 2000 } });

  const [selectedOption, setSelectedOption] = useState('');
  const [betAmount, setBetAmount] = useState('');
  const [actionType, setActionType] = useState<'bet' | 'resolve' | 'cancel' | 'lock' | null>(null);
  const [selectedWinner, setSelectedWinner] = useState('');

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  // Manejar éxito de transacción
  if (isSuccess && hash) {
    setTimeout(() => {
      refetch();
      if (actionType === 'bet') {
        setSelectedOption('');
        setBetAmount('');
      }
    }, 1000);
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400">Evento no encontrado</p>
      </div>
    );
  }

  const expired = isExpiredFromBlock(event.bettingDeadline, currentBlock?.timestamp);
  const timeRemaining = getTimeRemainingFromBlock(event.bettingDeadline, currentBlock?.timestamp);
  
  const canBet = event.status === EventStatus.Open && !expired && isConnected;
  const canResolve = isCreator && (event.status === EventStatus.Open || event.status === EventStatus.Locked);
  const canCancel = isCreator && event.status === EventStatus.Open && !expired;
  const canLock = isCreator && event.status === EventStatus.Open;

  const handleBet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOption || !betAmount) return;

    setActionType('bet');
    try {
      await writeContract({
        address: SPORTS_BETTING_ADDRESS,
        abi: SPORTS_BETTING_ABI,
        functionName: 'placeBet',
        args: [BigInt(eventId), selectedOption],
        value: parseEthValue(betAmount),
      });
    } catch (err) {
      console.error('Error placing bet:', err);
    }
  };

  const handleResolve = async () => {
    if (!selectedWinner) {
      alert('Selecciona la opción ganadora');
      return;
    }

    setActionType('resolve');
    await writeContract({
      address: SPORTS_BETTING_ADDRESS,
      abi: SPORTS_BETTING_ABI,
      functionName: 'resolveEvent',
      args: [BigInt(eventId), selectedWinner],
    });
  };

  const handleCancel = async () => {
    if (!confirm('¿Estás seguro de cancelar este evento? Todos los apostadores podrán retirar sus fondos.')) {
      return;
    }

    setActionType('cancel');
    await writeContract({
      address: SPORTS_BETTING_ADDRESS,
      abi: SPORTS_BETTING_ABI,
      functionName: 'cancelEvent',
      args: [BigInt(eventId)],
    });
  };

  const handleLock = async () => {
    setActionType('lock');
    await writeContract({
      address: SPORTS_BETTING_ADDRESS,
      abi: SPORTS_BETTING_ABI,
      functionName: 'lockEvent',
      args: [BigInt(eventId)],
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{event.name}</h1>
            <p className="text-gray-400">{event.description}</p>
          </div>
          <span className={`px-4 py-2 rounded-full text-sm font-medium ${
            event.status === EventStatus.Open ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
            event.status === EventStatus.Locked ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
            event.status === EventStatus.Resolved ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
            'bg-red-500/20 text-red-400 border border-red-500/30'
          }`}>
            {getEventStatusText(event.status)}
          </span>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-green-400" />
            <div>
              <p className="text-xs text-gray-400">Pool Total</p>
              <p className="text-lg font-semibold text-white">{formatEth(event.totalPool)} ETH</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-blue-400" />
            <div>
              <p className="text-xs text-gray-400">Tiempo Restante</p>
              <p className={`text-sm font-semibold ${expired ? 'text-red-400' : 'text-white'}`}>
                {timeRemaining}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <User className="w-5 h-5 text-purple-400" />
            <div>
              <p className="text-xs text-gray-400">Creador</p>
              <p className="text-sm text-white font-mono">
                {event.creator.slice(0, 6)}...{event.creator.slice(-4)}
              </p>
            </div>
          </div>

          {blockNumber && (
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-orange-400" />
              <div>
                <p className="text-xs text-gray-400">Bloque Actual</p>
                <p className="text-sm font-semibold text-white">#{blockNumber.toString()}</p>
              </div>
            </div>
          )}
        </div>

        {/* Información de Fechas Detallada */}
        <div className="mt-6 p-4 bg-white/5 rounded-lg border border-white/10">
          <h3 className="text-sm font-semibold text-white mb-3">📅 Información Temporal</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <PlayCircle className="w-4 h-4 text-blue-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-400">Fecha de Inicio del Evento</p>
                  <p className="text-sm text-white font-medium">{formatTimestamp(event.createdAt)}</p>
                  <p className="text-xs text-gray-500">Timestamp: {event.createdAt.toString()}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <StopCircle className="w-4 h-4 text-orange-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-400">Cierre de Apuestas (Deadline)</p>
                  <p className="text-sm text-white font-medium">{formatTimestamp(event.bettingDeadline)}</p>
                  <p className="text-xs text-gray-500">Timestamp: {event.bettingDeadline.toString()}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {currentBlock && (
                <>
                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-purple-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-400">Tiempo Actual de la Blockchain</p>
                      <p className="text-sm text-white font-medium">
                        {formatTimestamp(currentBlock.timestamp)}
                      </p>
                      <p className="text-xs text-gray-500">Timestamp: {currentBlock.timestamp.toString()}</p>
                      <p className="text-xs text-purple-400 mt-1">Bloque #{blockNumber?.toString()}</p>
                    </div>
                  </div>

                  <div className="pt-2 mt-2 border-t border-white/10">
                    {Number(currentBlock.timestamp) > Number(event.bettingDeadline) ? (
                      <div className="flex items-center gap-2">
                        <span className="text-red-400 text-sm font-semibold">⚠️ Deadline superado</span>
                        <span className="text-xs text-gray-400">
                          (hace {Math.floor((Number(currentBlock.timestamp) - Number(event.bettingDeadline)) / 3600)} horas)
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-green-400 text-sm font-semibold">✓ Dentro del plazo</span>
                        <span className="text-xs text-gray-400">
                          (faltan {Math.floor((Number(event.bettingDeadline) - Number(currentBlock.timestamp)) / 3600)} horas)
                        </span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {event.status === EventStatus.Resolved && (
          <div className="mt-6 p-4 bg-green-500/20 border border-green-500/30 rounded-lg">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-green-400" />
              <span className="text-green-400 font-semibold">
                Ganador: {event.winningOption}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Opciones de Apuesta */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Opciones de Apuesta</h2>
        <div className="space-y-3">
          {event.options.map((option) => (
            <OptionItem
              key={option}
              option={option}
              eventId={eventId}
              totalPool={event.totalPool}
              isSelected={selectedOption === option}
              onSelect={() => setSelectedOption(option)}
              canSelect={canBet}
              isWinner={event.status === EventStatus.Resolved && event.winningOption === option}
            />
          ))}
        </div>
      </div>

      {/* Mensajes */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
          Error: {error.message}
        </div>
      )}

      {isSuccess && (
        <div className="bg-green-500/20 border border-green-500/30 text-green-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          ¡Operación exitosa!
        </div>
      )}

      {/* Formulario de Apuesta */}
      {canBet && (
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Realizar Apuesta</h2>
          <form onSubmit={handleBet} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">
                Cantidad a Apostar (ETH)
              </label>
              <input
                type="number"
                step="0.0001"
                min="0.0001"
                value={betAmount}
                onChange={(e) => setBetAmount(e.target.value)}
                placeholder="0.1"
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={!selectedOption || isPending || isConfirming}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg transition-all font-medium shadow-lg flex items-center justify-center gap-2"
            >
              {isPending && actionType === 'bet' ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Confirma en MetaMask...
                </>
              ) : isConfirming && actionType === 'bet' ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Procesando apuesta...
                </>
              ) : (
                <>
                  <TrendingUp className="w-5 h-5" />
                  Apostar {betAmount || '0'} ETH por {selectedOption || '(selecciona una opción)'}
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Acciones del Creador */}
      {isCreator && (
        <div className="bg-gradient-to-br from-purple-500/10 to-blue-500/10 backdrop-blur-sm border border-white/20 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">Acciones del Creador</h2>

          {canResolve && (
            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-2">
                Seleccionar Ganador
              </label>
              <select
                value={selectedWinner}
                onChange={(e) => setSelectedWinner(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
              >
                <option value="">Selecciona la opción ganadora...</option>
                {event.options.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>

              <button
                onClick={handleResolve}
                disabled={!selectedWinner || isPending || isConfirming}
                className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
              >
                {isPending && actionType === 'resolve' || isConfirming && actionType === 'resolve' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Resolviendo...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Resolver Evento
                  </>
                )}
              </button>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-3">
            {canLock && (
              <button
                onClick={handleLock}
                disabled={isPending || isConfirming}
                className="bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 px-4 py-2 rounded-lg transition-colors font-medium flex items-center justify-center gap-2 border border-yellow-500/30"
              >
                {isPending && actionType === 'lock' || isConfirming && actionType === 'lock' ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Lock className="w-5 h-5" />
                    Bloquear Evento
                  </>
                )}
              </button>
            )}

            {canCancel && (
              <button
                onClick={handleCancel}
                disabled={isPending || isConfirming}
                className="bg-red-500/20 hover:bg-red-500/30 text-red-400 px-4 py-2 rounded-lg transition-colors font-medium flex items-center justify-center gap-2 border border-red-500/30"
              >
                {isPending && actionType === 'cancel' || isConfirming && actionType === 'cancel' ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <XCircle className="w-5 h-5" />
                    Cancelar Evento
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

function OptionItem({
  option,
  eventId,
  totalPool,
  isSelected,
  onSelect,
  canSelect,
  isWinner,
}: {
  option: string;
  eventId: number;
  totalPool: bigint;
  isSelected: boolean;
  onSelect: () => void;
  canSelect: boolean;
  isWinner: boolean;
}) {
  const { data: optionTotal } = useOptionTotal(eventId, option);
  const percentage = typeof optionTotal === 'bigint' && totalPool > BigInt(0) ? calculatePercentage(optionTotal, totalPool) : 0;

  return (
    <button
      onClick={onSelect}
      disabled={!canSelect}
      className={`w-full text-left p-4 rounded-lg border transition-all ${
        isWinner
          ? 'bg-green-500/20 border-green-500/50'
          : isSelected
          ? 'bg-blue-500/20 border-blue-500 shadow-lg'
          : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
      } ${!canSelect && 'cursor-not-allowed opacity-60'}`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className={`font-semibold ${isWinner ? 'text-green-400' : 'text-white'}`}>
          {option}
          {isWinner && ' 🏆'}
        </span>
        <span className="text-sm text-gray-400">{percentage.toFixed(1)}%</span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex-1 bg-white/10 rounded-full h-2 mr-3">
          <div
            className={`h-full rounded-full transition-all ${
              isWinner ? 'bg-green-400' : 'bg-blue-400'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className="text-sm font-medium text-white">
          {typeof optionTotal === 'bigint' ? formatEth(optionTotal) : '0.0000'} ETH
        </span>
      </div>
    </button>
  );
}

