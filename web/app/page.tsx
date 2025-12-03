'use client';

import { useState } from 'react';
import { ConnectWallet } from '@/components/ConnectWallet';
import { EventList } from '@/components/EventList';
import { CreateEventForm } from '@/components/CreateEventForm';
import { MyBets } from '@/components/MyBets';
import { AdminPanel } from '@/components/AdminPanel';
import { TimeTravel } from '@/components/TimeTravel';
import { BlockchainTime } from '@/components/BlockchainTime';
import { useIsContractOwner } from '@/hooks/useEvents';
import { TrendingUp, Plus, Wallet as WalletIcon, Shield, Clock } from 'lucide-react';

type Tab = 'events' | 'create' | 'mybets' | 'admin' | 'timetravel';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('events');
  const isOwner = useIsContractOwner();

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'events', label: 'Eventos', icon: <TrendingUp className="w-5 h-5" /> },
    { id: 'create', label: 'Crear Evento', icon: <Plus className="w-5 h-5" /> },
    { id: 'mybets', label: 'Mis Apuestas', icon: <WalletIcon className="w-5 h-5" /> },
    { id: 'timetravel', label: 'Time Travel', icon: <Clock className="w-5 h-5" /> },
  ];

  if (isOwner) {
    tabs.push({
      id: 'admin',
      label: 'Admin',
      icon: <Shield className="w-5 h-5" />,
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">SportsBetting</h1>
                <p className="text-xs text-gray-400">Apuestas Deportivas Descentralizadas</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <BlockchainTime />
              <ConnectWallet />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-500/20 to-purple-600/20 backdrop-blur-sm border border-white/10 rounded-xl p-8 mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">
            Bienvenido a SportsBetting
          </h2>
          <p className="text-gray-300 max-w-2xl">
            Plataforma descentralizada de apuestas deportivas construida en blockchain. 
            Crea eventos, realiza apuestas y gana de forma transparente y segura.
          </p>
          <div className="flex items-center gap-6 mt-4">
            <div>
              <p className="text-2xl font-bold text-blue-400">100%</p>
              <p className="text-sm text-gray-400">Descentralizado</p>
            </div>
            <div className="w-px h-12 bg-white/20" />
            <div>
              <p className="text-2xl font-bold text-green-400">0%</p>
              <p className="text-sm text-gray-400">Comisiones Ocultas</p>
            </div>
            <div className="w-px h-12 bg-white/20" />
            <div>
              <p className="text-2xl font-bold text-purple-400">24/7</p>
              <p className="text-sm text-gray-400">Disponibilidad</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'events' && <EventList />}
          {activeTab === 'create' && <CreateEventForm />}
          {activeTab === 'mybets' && <MyBets />}
          {activeTab === 'timetravel' && <TimeTravel />}
          {activeTab === 'admin' && <AdminPanel />}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/20 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-gray-400 text-sm">
            <p className="mb-2">
              SportsBetting - Apuestas Deportivas Descentralizadas
            </p>
            <p className="text-xs text-gray-500">
              Contrato: 0xe7f...F0512 | Red: Anvil Local (Chain ID: 3133731337)
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
