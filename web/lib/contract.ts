import { Address } from 'viem';
import SportsBettingABI from './SportsBettingABI.json';

// Dirección del contrato deployado en Anvil local
export const SPORTS_BETTING_ADDRESS = '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512' as Address;

// ABI del contrato
export const SPORTS_BETTING_ABI = SportsBettingABI;

// Enum de estados de eventos
export enum EventStatus {
  Open = 0,
  Locked = 1,
  Resolved = 2,
  Cancelled = 3,
}

// Tipos TypeScript para el contrato
export type Event = {
  id: bigint;
  name: string;
  description: string;
  creator: Address;
  bettingDeadline: bigint;
  status: EventStatus;
  totalPool: bigint;
  options: readonly string[];
  winningOption: string;
  createdAt: bigint;
};

export type Bet = {
  id: bigint;
  bettor: Address;
  eventId: bigint;
  option: string;
  amount: bigint;
  amountWithdrawn: bigint;
  timestamp: bigint;
};

// Helper para mapear estado a texto
export const getEventStatusText = (status: EventStatus): string => {
  switch (status) {
    case EventStatus.Open:
      return 'Abierto';
    case EventStatus.Locked:
      return 'Bloqueado';
    case EventStatus.Resolved:
      return 'Resuelto';
    case EventStatus.Cancelled:
      return 'Cancelado';
    default:
      return 'Desconocido';
  }
};

// Helper para color de estado
export const getEventStatusColor = (status: EventStatus): string => {
  switch (status) {
    case EventStatus.Open:
      return 'green';
    case EventStatus.Locked:
      return 'yellow';
    case EventStatus.Resolved:
      return 'blue';
    case EventStatus.Cancelled:
      return 'red';
    default:
      return 'gray';
  }
};

