import { Address } from 'viem';
import { formatEther, parseEther } from 'viem';
import { formatDistanceToNow, format } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Formatea una dirección Ethereum para mostrar
 */
export function formatAddress(address?: Address | string): string {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Formatea una cantidad de ETH para mostrar
 */
export function formatEth(wei: bigint | string | number, decimals: number = 4): string {
  try {
    const weiValue = typeof wei === 'bigint' ? wei : BigInt(wei.toString());
    const ethValue = formatEther(weiValue);
    const numValue = parseFloat(ethValue);
    return numValue.toFixed(decimals);
  } catch {
    return '0.0000';
  }
}

/**
 * Parsea una cantidad de ETH a Wei
 */
export function parseEthValue(eth: string): bigint {
  try {
    return parseEther(eth);
  } catch {
    return BigInt(0);
  }
}

/**
 * Formatea un timestamp para mostrar
 */
export function formatTimestamp(timestamp: bigint | number): string {
  const date = new Date(Number(timestamp) * 1000);
  return format(date, 'dd/MM/yyyy HH:mm', { locale: es });
}

/**
 * Calcula tiempo restante desde ahora (usando tiempo del navegador)
 * DEPRECADO: Usar getTimeRemainingFromBlock en su lugar
 */
export function getTimeRemaining(timestamp: bigint | number): string {
  const date = new Date(Number(timestamp) * 1000);
  const now = new Date();
  
  if (date < now) {
    return 'Expirado';
  }
  
  return formatDistanceToNow(date, { locale: es, addSuffix: true });
}

/**
 * Calcula tiempo restante desde el timestamp de la blockchain
 */
export function getTimeRemainingFromBlock(
  deadline: bigint | number, 
  blockTimestamp?: bigint | number
): string {
  const deadlineNum = Number(deadline);
  
  if (!blockTimestamp) {
    // Fallback al método antiguo si no hay timestamp del bloque
    return getTimeRemaining(deadline);
  }
  
  const blockNum = Number(blockTimestamp);
  
  if (deadlineNum <= blockNum) {
    return 'Expirado';
  }
  
  const secondsRemaining = deadlineNum - blockNum;
  const deadlineDate = new Date(deadlineNum * 1000);
  const blockDate = new Date(blockNum * 1000);
  
  return formatDistanceToNow(deadlineDate, { locale: es, addSuffix: true });
}

/**
 * Verifica si un timestamp ya pasó (usando tiempo del navegador)
 * DEPRECADO: Usar isExpiredFromBlock en su lugar
 */
export function isExpired(timestamp: bigint | number): boolean {
  const date = new Date(Number(timestamp) * 1000);
  return date < new Date();
}

/**
 * Verifica si un timestamp ya pasó según la blockchain
 */
export function isExpiredFromBlock(
  deadline: bigint | number,
  blockTimestamp?: bigint | number
): boolean {
  if (!blockTimestamp) {
    // Fallback al método antiguo
    return isExpired(deadline);
  }
  
  return Number(deadline) <= Number(blockTimestamp);
}

/**
 * Trunca un string largo
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + '...';
}

/**
 * Calcula porcentaje
 */
export function calculatePercentage(part: bigint, total: bigint): number {
  if (total === BigInt(0)) return 0;
  return Number((part * BigInt(10000)) / total) / 100;
}

/**
 * Helper para combinar clases CSS
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

