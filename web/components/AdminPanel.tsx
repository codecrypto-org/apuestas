'use client';

import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { useIsContractOwner } from '@/hooks/useEvents';
import { useProtocolFee, useAccumulatedFees, useIsPaused } from '@/hooks/useBets';
import { SPORTS_BETTING_ADDRESS, SPORTS_BETTING_ABI } from '@/lib/contract';
import { formatEth } from '@/lib/utils';
import { Settings, DollarSign, Pause, Play, Loader2, CheckCircle, Shield } from 'lucide-react';

export function AdminPanel() {
  const isOwner = useIsContractOwner();
  const { data: currentFee } = useProtocolFee();
  const { data: accumulatedFees } = useAccumulatedFees();
  const { data: isPaused } = useIsPaused();

  const [newFee, setNewFee] = useState('');
  const [withdrawAddress, setWithdrawAddress] = useState('');

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  if (!isOwner) {
    return null;
  }

  const handleUpdateFee = async (e: React.FormEvent) => {
    e.preventDefault();
    const feeValue = parseInt(newFee);

    if (isNaN(feeValue) || feeValue < 0 || feeValue > 500) {
      alert('El fee debe estar entre 0 y 500 (0% a 5%)');
      return;
    }

    await writeContract({
      address: SPORTS_BETTING_ADDRESS,
      abi: SPORTS_BETTING_ABI,
      functionName: 'setProtocolFee',
      args: [BigInt(feeValue)],
    });
  };

  const handleWithdrawFees = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!withdrawAddress) {
      alert('Ingresa una dirección válida');
      return;
    }

    await writeContract({
      address: SPORTS_BETTING_ADDRESS,
      abi: SPORTS_BETTING_ABI,
      functionName: 'withdrawFees',
      args: [withdrawAddress as `0x${string}`],
    });
  };

  const handleTogglePause = async () => {
    const functionName = isPaused ? 'unpause' : 'pause';
    await writeContract({
      address: SPORTS_BETTING_ADDRESS,
      abi: SPORTS_BETTING_ABI,
      functionName,
    });
  };

  const currentFeePercent = currentFee ? Number(currentFee) / 100 : 0;

  return (
    <div className="bg-gradient-to-br from-purple-500/10 to-blue-500/10 backdrop-blur-sm border border-white/20 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <Shield className="w-6 h-6 text-purple-400" />
        <h2 className="text-2xl font-bold text-white">Panel de Administración</h2>
      </div>

      {/* Estado del Contrato */}
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <p className="text-sm text-gray-400 mb-1">Protocol Fee Actual</p>
          <p className="text-2xl font-bold text-white">{currentFeePercent}%</p>
        </div>

        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <p className="text-sm text-gray-400 mb-1">Fees Acumulados</p>
          <p className="text-2xl font-bold text-green-400">
            {typeof accumulatedFees === 'bigint' ? formatEth(accumulatedFees) : '0.0000'} ETH
          </p>
        </div>

        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <p className="text-sm text-gray-400 mb-1">Estado del Contrato</p>
          <p className={`text-2xl font-bold ${isPaused ? 'text-red-400' : 'text-green-400'}`}>
            {isPaused ? 'Pausado' : 'Activo'}
          </p>
        </div>
      </div>

      {/* Mensajes de Estado */}
      {error && (
        <div className="mb-4 bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
          Error: {error.message}
        </div>
      )}

      {isSuccess && (
        <div className="mb-4 bg-green-500/20 border border-green-500/30 text-green-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          ¡Operación exitosa!
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Actualizar Fee */}
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-4">
            <Settings className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-semibold text-white">Actualizar Protocol Fee</h3>
          </div>

          <form onSubmit={handleUpdateFee} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">
                Nuevo Fee (0-500 = 0%-5%)
              </label>
              <input
                type="number"
                value={newFee}
                onChange={(e) => setNewFee(e.target.value)}
                min="0"
                max="500"
                placeholder="200 = 2%"
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isPending || isConfirming}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
            >
              {isPending || isConfirming ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Procesando...
                </>
              ) : (
                <>
                  <Settings className="w-4 h-4" />
                  Actualizar Fee
                </>
              )}
            </button>
          </form>
        </div>

        {/* Retirar Fees */}
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-4">
            <DollarSign className="w-5 h-5 text-green-400" />
            <h3 className="text-lg font-semibold text-white">Retirar Fees</h3>
          </div>

          <form onSubmit={handleWithdrawFees} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">
                Dirección Destino
              </label>
              <input
                type="text"
                value={withdrawAddress}
                onChange={(e) => setWithdrawAddress(e.target.value)}
                placeholder="0x..."
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isPending || isConfirming || !accumulatedFees || accumulatedFees === BigInt(0)}
              className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
            >
              {isPending || isConfirming ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Procesando...
                </>
              ) : (
                <>
                  <DollarSign className="w-4 h-4" />
                  Retirar {typeof accumulatedFees === 'bigint' ? formatEth(accumulatedFees) : '0.0000'} ETH
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Pausar/Reanudar Contrato */}
      <div className="mt-6 bg-white/5 rounded-lg p-4 border border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">
              Control de Emergencia
            </h3>
            <p className="text-sm text-gray-400">
              {isPaused 
                ? 'El contrato está pausado. Ninguna operación es posible.'
                : 'Pausa el contrato en caso de emergencia.'}
            </p>
          </div>

          <button
            onClick={handleTogglePause}
            disabled={isPending || isConfirming}
            className={`px-6 py-3 rounded-lg transition-colors font-medium flex items-center gap-2 ${
              isPaused
                ? 'bg-green-500 hover:bg-green-600 text-white'
                : 'bg-red-500 hover:bg-red-600 text-white'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isPending || isConfirming ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Procesando...
              </>
            ) : isPaused ? (
              <>
                <Play className="w-5 h-5" />
                Reanudar
              </>
            ) : (
              <>
                <Pause className="w-5 h-5" />
                Pausar
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

