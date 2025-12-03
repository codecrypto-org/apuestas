'use client';

import { useReadContract, useAccount } from 'wagmi';
import { SPORTS_BETTING_ADDRESS, SPORTS_BETTING_ABI, Bet } from '@/lib/contract';
import { Address } from 'viem';

/**
 * Hook para obtener el contador de apuestas
 */
export function useBetCounter() {
  return useReadContract({
    address: SPORTS_BETTING_ADDRESS,
    abi: SPORTS_BETTING_ABI,
    functionName: 'betCounter',
  });
}

/**
 * Hook para obtener información de una apuesta específica
 */
export function useBet(betId: number | bigint) {
  const result = useReadContract({
    address: SPORTS_BETTING_ADDRESS,
    abi: SPORTS_BETTING_ABI,
    functionName: 'bets',
    args: [BigInt(betId)],
  });

  if (!result.data || !Array.isArray(result.data)) return { ...result, data: undefined };

  const [id, bettor, eventId, option, amount, amountWithdrawn, timestamp] = result.data;

  return {
    ...result,
    data: {
      id,
      bettor,
      eventId,
      option,
      amount,
      amountWithdrawn,
      timestamp,
    } as Bet,
  };
}

/**
 * Hook para obtener las apuestas del usuario conectado
 */
export function useUserBets(userAddress?: Address) {
  const { address } = useAccount();
  const addressToUse = userAddress || address;

  return useReadContract({
    address: SPORTS_BETTING_ADDRESS,
    abi: SPORTS_BETTING_ABI,
    functionName: 'getUserBets',
    args: addressToUse ? [addressToUse] : undefined,
    query: {
      enabled: !!addressToUse,
    },
  });
}

/**
 * Hook para calcular ganancias potenciales de una apuesta
 */
export function useCalculatePotentialWinnings(betId: number | bigint) {
  return useReadContract({
    address: SPORTS_BETTING_ADDRESS,
    abi: SPORTS_BETTING_ABI,
    functionName: 'calculatePotentialWinnings',
    args: [BigInt(betId)],
  });
}

/**
 * Hook para obtener el protocol fee
 */
export function useProtocolFee() {
  return useReadContract({
    address: SPORTS_BETTING_ADDRESS,
    abi: SPORTS_BETTING_ABI,
    functionName: 'protocolFeePercentage',
  });
}

/**
 * Hook para obtener fees acumulados
 */
export function useAccumulatedFees() {
  return useReadContract({
    address: SPORTS_BETTING_ADDRESS,
    abi: SPORTS_BETTING_ABI,
    functionName: 'accumulatedFees',
  });
}

/**
 * Hook para verificar si el contrato está pausado
 */
export function useIsPaused() {
  return useReadContract({
    address: SPORTS_BETTING_ADDRESS,
    abi: SPORTS_BETTING_ABI,
    functionName: 'paused',
  });
}

