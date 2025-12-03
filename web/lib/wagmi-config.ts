import { http, createConfig, createStorage, cookieStorage } from 'wagmi';
import { Chain } from 'viem';
import { injected } from 'wagmi/connectors';

// Configuración de la red Anvil local
export const anvilLocal = {
  id: 3133731337,
  name: 'Anvil Local',
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: {
      http: ['http://127.0.0.1:55556'],
    },
    public: {
      http: ['http://127.0.0.1:55556'],
    },
  },
  blockExplorers: {
    default: { name: 'Local', url: 'http://localhost:55556' },
  },
  testnet: true,
} as const satisfies Chain;

export const config = createConfig({
  chains: [anvilLocal],
  connectors: [
    injected({
      target: 'metaMask',
    }),
  ],
  storage: createStorage({
    storage: cookieStorage,
  }),
  ssr: true,
  transports: {
    [anvilLocal.id]: http(),
  },
});

declare module 'wagmi' {
  interface Register {
    config: typeof config;
  }
}

