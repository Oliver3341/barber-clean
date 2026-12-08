'use client';

import React, { useState } from 'react';
import { Scissors, CheckCircle2, Gift } from 'lucide-react';

interface StampCardProps {
  clienteNombre: string;
  barberiaNombre: string;
  sellosActuales: number;
  sellosMeta: number;
  premioTexto: string;
}

export default function StampCardClient({
  clienteNombre,
  barberiaNombre,
  sellosActuales,
  sellosMeta,
  premioTexto,
}: StampCardProps) {
  const [sellos, setSellos] = useState<number>(sellosActuales);
  const completado = sellos >= sellosMeta;

  return (
    <div className="max-w-md mx-auto bg-zinc-900 text-white rounded-2xl p-6 shadow-xl border border-zinc-800">
      <div className="flex justify-between items-center mb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
            {barberiaNombre}
          </p>
          <h1 className="text-2xl font-bold mt-1">{clienteNombre}</h1>
        </div>
        <div className="bg-amber-500/10 p-3 rounded-full text-amber-400">
          <Scissors className="w-6 h-6" />
        </div>
      </div>

      <div className="grid grid-cols-5 gap-3 my-6">
        {Array.from({ length: sellosMeta }).map((_, index) => {
          const activo = index < sellos;
          return (
            <div
              key={index}
              className={`aspect-square rounded-xl flex items-center justify-center border transition-all ${
                activo
                  ? 'bg-amber-500 border-amber-400 text-zinc-950 shadow-md shadow-amber-500/20'
                  : 'bg-zinc-800/60 border-zinc-700 text-zinc-600'
              }`}
            >
              {activo ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : (
                <span className="text-sm font-medium">{index + 1}</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-zinc-800/80 rounded-xl p-4 flex items-center gap-3">
        <Gift className="w-5 h-5 text-amber-400 shrink-0" />
        <p className="text-sm text-zinc-300">
          {completado ? (
            <span className="text-amber-400 font-semibold">
              ¡Felicidades! Ya puedes canjear: {premioTexto}
            </span>
          ) : (
            <span>
              Junta {sellosMeta} sellos para ganar: <strong>{premioTexto}</strong>
            </span>
          )}
        </p>
      </div>

      <button
        type="button"
        onClick={() => setSellos((prev) => (prev < sellosMeta ? prev + 1 : 0))}
        className="w-full mt-5 py-2.5 px-4 bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-400 rounded-lg transition"
      >
        Simular sello (vista previa)
      </button>
    </div>
  );
}