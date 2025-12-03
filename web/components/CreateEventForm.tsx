'use client';

import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { SPORTS_BETTING_ADDRESS, SPORTS_BETTING_ABI } from '@/lib/contract';
import { Plus, X, Calendar, Loader2, CheckCircle } from 'lucide-react';

export function CreateEventForm() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [deadline, setDeadline] = useState('');

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const addOption = () => {
    setOptions([...options, '']);
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validaciones
    if (!name.trim()) {
      alert('El nombre es requerido');
      return;
    }

    const validOptions = options.filter((opt) => opt.trim());
    if (validOptions.length < 2) {
      alert('Se requieren al menos 2 opciones');
      return;
    }

    if (!deadline) {
      alert('La fecha límite es requerida');
      return;
    }

    const deadlineTimestamp = Math.floor(new Date(deadline).getTime() / 1000);
    const now = Math.floor(Date.now() / 1000);

    if (deadlineTimestamp <= now) {
      alert('La fecha límite debe ser en el futuro');
      return;
    }

    try {
      await writeContract({
        address: SPORTS_BETTING_ADDRESS,
        abi: SPORTS_BETTING_ABI,
        functionName: 'createEvent',
        args: [name, description, validOptions, BigInt(deadlineTimestamp)],
      });
    } catch (err) {
      console.error('Error creating event:', err);
    }
  };

  // Resetear formulario después de éxito
  if (isSuccess) {
    setTimeout(() => {
      setName('');
      setDescription('');
      setOptions(['', '']);
      setDeadline('');
      window.location.reload();
    }, 2000);
  }

  // Calcular fecha mínima (1 hora desde ahora)
  const minDate = new Date(Date.now() + 3600000).toISOString().slice(0, 16);

  return (
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
      <h2 className="text-2xl font-bold text-white mb-6">Crear Nuevo Evento</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Nombre */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Nombre del Evento *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="ej: Real Madrid vs Barcelona"
            required
          />
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Descripción
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
            placeholder="Describe el evento deportivo..."
          />
        </div>

        {/* Opciones */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Opciones de Apuesta * (mínimo 2)
          </label>
          <div className="space-y-2">
            {options.map((option, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  className="flex-1 bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={`Opción ${index + 1}`}
                  required
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addOption}
            className="mt-3 flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm"
          >
            <Plus className="w-4 h-4" />
            Agregar Opción
          </button>
        </div>

        {/* Fecha Límite */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Fecha Límite para Apostar *
          </label>
          <div className="relative">
            <input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              min={minDate}
              className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* Estado */}
        {error && (
          <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
            Error: {error.message}
          </div>
        )}

        {isSuccess && (
          <div className="bg-green-500/20 border border-green-500/30 text-green-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            ¡Evento creado exitosamente!
          </div>
        )}

        {/* Botón */}
        <button
          type="submit"
          disabled={isPending || isConfirming}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg transition-all font-medium shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
        >
          {isPending || isConfirming ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{isPending ? 'Confirma en MetaMask...' : 'Creando evento...'}</span>
            </>
          ) : (
            <span>Crear Evento</span>
          )}
        </button>
      </form>
    </div>
  );
}

