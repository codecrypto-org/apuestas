'use client';

import { useAllEvents, useEvent } from '@/hooks/useEvents';
import { EventCard } from './EventCard';
import { EventStatus } from '@/lib/contract';
import { useState } from 'react';
import { Loader2, Filter } from 'lucide-react';

type FilterType = 'all' | 'open' | 'locked' | 'resolved' | 'cancelled';

export function EventList() {
  const { eventIds, totalEvents } = useAllEvents();
  const [filter, setFilter] = useState<FilterType>('all');

  const filters: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'open', label: 'Abiertos' },
    { value: 'locked', label: 'Bloqueados' },
    { value: 'resolved', label: 'Resueltos' },
    { value: 'cancelled', label: 'Cancelados' },
  ];

  if (totalEvents === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 text-lg">
          No hay eventos disponibles aún.
        </p>
        <p className="text-gray-500 text-sm mt-2">
          ¡Sé el primero en crear un evento!
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Filtros */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
        <Filter className="w-5 h-5 text-gray-400 flex-shrink-0" />
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              filter === f.value
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Lista de eventos */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {eventIds.map((eventId) => (
          <EventItem key={eventId} eventId={eventId} filter={filter} />
        ))}
      </div>
    </div>
  );
}

function EventItem({ eventId, filter }: { eventId: number; filter: FilterType }) {
  const { data: event, isLoading } = useEvent(eventId);

  if (isLoading) {
    return (
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 flex items-center justify-center h-48">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!event) return null;

  // Aplicar filtro
  if (filter !== 'all') {
    const statusFilter = filter.toUpperCase() as keyof typeof EventStatus;
    if (event.status !== EventStatus[statusFilter]) {
      return null;
    }
  }

  return <EventCard event={event} />;
}

