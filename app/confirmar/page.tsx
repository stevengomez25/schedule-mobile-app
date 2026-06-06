// SkedleWeb/app/confirmar/page.tsx
"use client";

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { confirmSlot } from '../actions';

function ConfirmContent() {
  const searchParams = useSearchParams();
  const slotId = searchParams.get('id');
  
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  if (!slotId) {
    return (
      <div className="text-center">
        <h1 className="text-3xl font-bold text-red-400 mb-4">Enlace Inválido</h1>
        <p className="text-slate-400">No se encontró el identificador de la reserva.</p>
      </div>
    );
  }

  const handleConfirm = async () => {
    setStatus('loading');
    const result = await confirmSlot(slotId);
    
    if (result.success) {
      setStatus('success');
      setMessage(result.message || 'Confirmado');
    } else {
      setStatus('error');
      setMessage(result.error || 'Error desconocido');
    }
  };

  if (status === 'success') {
    return (
      <div className="text-center animate-in zoom-in-95 duration-500 bg-slate-800 p-8 rounded-3xl border border-slate-700 shadow-2xl shadow-blue-900/20">
        <div className="text-7xl mb-6">🤝</div>
        <h1 className="text-4xl font-black mb-4 tracking-tight text-white">{message}</h1>
        <p className="text-slate-300 text-lg">
          Tu entrenador ha sido notificado. ¡Prepárate para darlo todo!
        </p>
      </div>
    );
  }

  return (
    <div className="text-center animate-in fade-in slide-in-from-bottom-4 duration-500 bg-slate-800 p-8 rounded-3xl border border-slate-700">
      <div className="text-6xl mb-6">⚡</div>
      <h1 className="text-3xl font-black mb-4 text-white">Confirma tu asistencia</h1>
      <p className="text-slate-400 mb-8 text-lg">
        Estás a un paso de asegurar tu entrenamiento. Haz clic en el botón para confirmar.
      </p>
      
      {status === 'error' && (
        <p className="text-red-400 font-bold mb-4">{message}</p>
      )}

      <button 
        onClick={handleConfirm}
        disabled={status === 'loading'}
        className="w-full bg-blue-500 text-white text-xl font-black p-5 rounded-xl hover:bg-blue-400 transition-colors disabled:opacity-50"
      >
        {status === 'loading' ? 'Confirmando...' : 'Sí, confirmo mi asistencia'}
      </button>
    </div>
  );
}

// Next.js requiere envolver componentes que usan useSearchParams en Suspense
export default function ConfirmPage() {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <Suspense fallback={<div className="text-white text-center text-xl animate-pulse">Cargando detalles...</div>}>
          <ConfirmContent />
        </Suspense>
      </div>
    </div>
  );
}