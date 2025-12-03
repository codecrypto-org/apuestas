'use client';

import { useReadContract, useAccount } from 'wagmi';
import { SPORTS_BETTING_ADDRESS, SPORTS_BETTING_ABI, Event, EventStatus } from '@/lib/contract';

/**
 * Hook para obtener el contador de eventos
 */
export function useEventCounter() {
  return useReadContract({
    address: SPORTS_BETTING_ADDRESS,
    abi: SPORTS_BETTING_ABI,
    functionName: 'eventCounter',
  });
}

/**
 * Hook para obtener información de un evento específico
 */
export function useEvent(eventId: number | bigint) {
  const result = useReadContract({
    address: SPORTS_BETTING_ADDRESS,
    abi: SPORTS_BETTING_ABI,
    functionName: 'getEvent',
    args: [BigInt(eventId)],
  });

  if (!result.data || !Array.isArray(result.data)) return { ...result, data: undefined };

  const [id, name, description, creator, bettingDeadline, status, totalPool, options, winningOption, createdAt] = result.data;

  return {
    ...result,
    data: {
      id,
      name,
      description,
      creator,
      bettingDeadline,
      status: Number(status) as EventStatus,
      totalPool,
      options,
      winningOption,
      createdAt,
    } as Event,
  };
}

/**
 * Hook para obtener todos los eventos
 */
export function useAllEvents() {
  const { data: eventCounter } = useEventCounter();
  const totalEvents = eventCounter ? Number(eventCounter) : 0;

  // Obtener todos los eventos
  const eventIds = Array.from({ length: totalEvents }, (_, i) => i);
  
  return {
    eventIds,
    totalEvents,
  };
}

/**
 * Hook para obtener el total apostado en una opción
 */
export function useOptionTotal(eventId: number | bigint, option: string) {
  return useReadContract({
    address: SPORTS_BETTING_ADDRESS,
    abi: SPORTS_BETTING_ABI,
    functionName: 'getOptionTotal',
    args: [BigInt(eventId), option],
  });
}

/**
 * Hook para obtener las apuestas de un evento
 */
export function useEventBets(eventId: number | bigint) {
  return useReadContract({
    address: SPORTS_BETTING_ADDRESS,
    abi: SPORTS_BETTING_ABI,
    functionName: 'getEventBets',
    args: [BigInt(eventId)],
  });
}

/**
 * Hook para verificar si el usuario es el creador de un evento
 */
export function useIsEventCreator(event?: Event) {
  const { address } = useAccount();
  
  if (!event || !address) return false;
  
  return event.creator.toLowerCase() === address.toLowerCase();
}

/**
 * Hook para verificar si el usuario es el owner del contrato
 */
export function useIsContractOwner() {
  const { address } = useAccount();
  const { data: owner } = useReadContract({
    address: SPORTS_BETTING_ADDRESS,
    abi: SPORTS_BETTING_ABI,
    functionName: 'owner',
  });
  
  if (!address || !owner || typeof owner !== 'string') return false;
  
  return owner.toLowerCase() === address.toLowerCase();
}

