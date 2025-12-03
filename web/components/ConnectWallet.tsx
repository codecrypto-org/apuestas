'use client';

import { useAccount, useConnect, useDisconnect, useBalance } from 'wagmi';
import { formatAddress, formatEth } from '@/lib/utils';
import { Wallet, LogOut, AlertCircle } from 'lucide-react';

export function ConnectWallet() {
  const { address, isConnected, chain } = useAccount();
  const { connect, connectors, error, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { data: balance } = useBalance({
    address: address,
  });

  const isWrongNetwork = isConnected && chain?.id !== 3133731337;

  if (isConnected) {
    return (
      <div className="flex items-center gap-4">
        {isWrongNetwork && (
          <div className="flex items-center gap-2 bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>Red incorrecta</span>
          </div>
        )}
        
        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20">
          <div className="flex flex-col items-end">
            <span className="text-sm font-medium">
              {formatAddress(address)}
            </span>
            {balance && (
              <span className="text-xs text-gray-400">
                {formatEth(balance.value)} ETH
              </span>
            )}
          </div>
        </div>

        <button
          onClick={() => disconnect()}
          className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 px-4 py-2 rounded-lg transition-colors border border-red-500/30"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Desconectar</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      {error && (
        <div className="text-red-400 text-sm">
          {error.message}
        </div>
      )}
      
      {connectors.map((connector) => (
        <button
          key={connector.uid}
          onClick={() => connect({ connector })}
          disabled={isPending}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg transition-all font-medium shadow-lg hover:shadow-xl"
        >
          <Wallet className="w-5 h-5" />
          <span>
            {isPending ? 'Conectando...' : 'Conectar MetaMask'}
          </span>
        </button>
      ))}
    </div>
  );
}

