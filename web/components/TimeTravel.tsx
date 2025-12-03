'use client';

import { useState } from 'react';
import { usePublicClient } from 'wagmi';
import { Clock, FastForward, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

/**
 * Componente para manipular el tiempo en Anvil (solo para testing)
 * Permite avanzar el tiempo de la blockchain para probar deadlines
 */
export function TimeTravel() {
  const [hours, setHours] = useState('1');
  const [days, setDays] = useState('0');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [customTimestamp, setCustomTimestamp] = useState('');

  const publicClient = usePublicClient();

  const increaseTime = async (seconds: number) => {
    if (!publicClient) {
      setMessage({ type: 'error', text: 'Cliente no conectado' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      // Aumentar el tiempo en Anvil
      await (publicClient as any).request({
        method: 'evm_increaseTime',
        params: [seconds],
      });

      // Minar un nuevo bloque para aplicar el cambio
      await (publicClient as any).request({
        method: 'evm_mine',
        params: [],
      });

      const hoursAdded = Math.floor(seconds / 3600);
      const daysAdded = Math.floor(seconds / 86400);
      
      setMessage({
        type: 'success',
        text: `Tiempo avanzado: ${daysAdded > 0 ? `${daysAdded} días ` : ''}${hoursAdded % 24} horas. ¡Refresca la página para ver cambios!`,
      });
      
      // Sugerir al usuario que refresque
      setTimeout(() => {
        if (confirm('Tiempo avanzado exitosamente. ¿Quieres refrescar la página para ver los cambios?')) {
          window.location.reload();
        }
      }, 1000);
    } catch (error: any) {
      console.error('Error advancing time:', error);
      setMessage({
        type: 'error',
        text: error.message || 'Error al avanzar el tiempo',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const setNextBlockTimestamp = async (timestamp: number) => {
    if (!publicClient) {
      setMessage({ type: 'error', text: 'Cliente no conectado' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      // Establecer el timestamp del próximo bloque
      await (publicClient as any).request({
        method: 'evm_setNextBlockTimestamp',
        params: [timestamp],
      });

      // Minar un bloque
      await (publicClient as any).request({
        method: 'evm_mine',
        params: [],
      });

      const date = new Date(timestamp * 1000);
      setMessage({
        type: 'success',
        text: `Blockchain avanzada a: ${date.toLocaleString('es-ES')}. ¡Refresca la página para ver cambios!`,
      });
      
      // Sugerir al usuario que refresque
      setTimeout(() => {
        if (confirm('Tiempo actualizado exitosamente. ¿Quieres refrescar la página para ver los cambios?')) {
          window.location.reload();
        }
      }, 1000);
    } catch (error: any) {
      console.error('Error setting timestamp:', error);
      setMessage({
        type: 'error',
        text: error.message || 'Error al establecer timestamp',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickJump = async () => {
    const totalSeconds = parseInt(days) * 86400 + parseInt(hours) * 3600;
    if (totalSeconds > 0) {
      await increaseTime(totalSeconds);
    }
  };

  const handleSetTimestamp = async () => {
    const timestamp = parseInt(customTimestamp);
    if (!isNaN(timestamp) && timestamp > 0) {
      await setNextBlockTimestamp(timestamp);
    } else {
      setMessage({ type: 'error', text: 'Timestamp inválido' });
    }
  };

  const handleSetToDate = async (dateString: string) => {
    const date = new Date(dateString);
    const timestamp = Math.floor(date.getTime() / 1000);
    
    if (!isNaN(timestamp) && timestamp > 0) {
      await setNextBlockTimestamp(timestamp);
    } else {
      setMessage({ type: 'error', text: 'Fecha inválida' });
    }
  };

  const getCurrentTimestamp = async () => {
    if (!publicClient) return;

    try {
      const block = await publicClient.getBlock();
      const currentTime = Number(block.timestamp);
      const date = new Date(currentTime * 1000);
      
      setMessage({
        type: 'success',
        text: `Tiempo actual: ${date.toLocaleString('es-ES')} (${currentTime})`,
      });
    } catch (error) {
      console.error('Error getting current time:', error);
    }
  };

  return (
    <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 backdrop-blur-sm border border-orange-500/20 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <Clock className="w-6 h-6 text-orange-400" />
        <div>
          <h3 className="text-xl font-bold text-white">Time Travel (Testing)</h3>
          <p className="text-sm text-gray-400">Manipula el tiempo de la blockchain Anvil</p>
        </div>
      </div>

      {/* Mensaje de estado */}
      {message && (
        <div
          className={`mb-4 px-4 py-3 rounded-lg text-sm flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-green-500/20 border border-green-500/30 text-green-400'
              : 'bg-red-500/20 border border-red-500/30 text-red-400'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <div className="space-y-6">
        {/* Botón para ver tiempo actual */}
        <button
          onClick={getCurrentTimestamp}
          disabled={isLoading}
          className="w-full bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 px-4 py-2 rounded-lg transition-colors border border-blue-500/30 flex items-center justify-center gap-2"
        >
          <Clock className="w-4 h-4" />
          Ver Tiempo Actual de la Blockchain
        </button>

        {/* Avance rápido por días/horas */}
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <h4 className="text-sm font-semibold text-white mb-3">Avanzar Tiempo</h4>
          
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Días</label>
              <input
                type="number"
                min="0"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Horas</label>
              <input
                type="number"
                min="0"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="1"
              />
            </div>
          </div>

          <button
            onClick={handleQuickJump}
            disabled={isLoading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Avanzando...
              </>
            ) : (
              <>
                <FastForward className="w-4 h-4" />
                Avanzar Tiempo
              </>
            )}
          </button>
        </div>

        {/* Establecer fecha específica */}
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <h4 className="text-sm font-semibold text-white mb-3">Saltar a Fecha Específica</h4>
          
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Fecha y Hora</label>
              <input
                type="datetime-local"
                onChange={(e) => handleSetToDate(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div className="pt-2 border-t border-white/10">
              <label className="block text-xs text-gray-400 mb-1">O usar Timestamp Unix</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={customTimestamp}
                  onChange={(e) => setCustomTimestamp(e.target.value)}
                  placeholder="1234567890"
                  className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  onClick={handleSetTimestamp}
                  disabled={isLoading}
                  className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Ir
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Atajos rápidos */}
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <h4 className="text-sm font-semibold text-white mb-3">Atajos Rápidos</h4>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => increaseTime(3600)}
              disabled={isLoading}
              className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-lg transition-colors text-sm"
            >
              +1 hora
            </button>
            <button
              onClick={() => increaseTime(86400)}
              disabled={isLoading}
              className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-lg transition-colors text-sm"
            >
              +1 día
            </button>
            <button
              onClick={() => increaseTime(604800)}
              disabled={isLoading}
              className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-lg transition-colors text-sm"
            >
              +1 semana
            </button>
            <button
              onClick={() => increaseTime(2592000)}
              disabled={isLoading}
              className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-lg transition-colors text-sm"
            >
              +1 mes
            </button>
          </div>
        </div>

        {/* Botón de Refresh */}
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-white mb-2">¿Avanzaste el tiempo?</h4>
          <p className="text-xs text-gray-400 mb-3">
            Después de avanzar el tiempo, necesitas refrescar la página para que los eventos actualicen su estado.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refrescar Página y Ver Cambios
          </button>
        </div>

        {/* Advertencia */}
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 text-xs text-yellow-400">
          <strong>⚠️ Solo para testing:</strong> Esta funcionalidad solo funciona con Anvil local. 
          No usar en producción ni en redes reales.
        </div>
      </div>
    </div>
  );
}

