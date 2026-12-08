'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Search, PlusCircle, Gift, UserPlus, Scissors, CheckCircle2 } from 'lucide-react';

interface Barberia {
  id: string;
  nombre: string;
  slug: string;
  sellos_meta: number;
  premio_texto: string;
}

interface TarjetaCliente {
  id: string;
  qr_token: string;
  sellos_actuales: number;
  clientes: {
    id: string;
    nombre: string;
    telefono: string;
  };
}

export default function AdminBarberiaPage() {
  const params = useParams();
  const slug = typeof params.slug === 'string' ? params.slug : '';

  const [barberia, setBarberia] = useState<Barberia | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);
  const [busqueda, setBusqueda] = useState<string>('');
  const [tarjetaActiva, setTarjetaActiva] = useState<TarjetaCliente | null>(null);
  const [mensaje, setMensaje] = useState<string>('');
  const [nuevoNombre, setNuevoNombre] = useState<string>('');
  const [nuevoTelefono, setNuevoTelefono] = useState<string>('');
  const [mostrarRegistro, setMostrarRegistro] = useState<boolean>(false);

  useEffect(() => {
    async function cargarBarberia() {
      if (!slug) return;
      const { data } = await supabase
        .from('barberias')
        .select('*')
        .eq('slug', slug)
        .single();

      if (data) setBarberia(data);
      setCargando(false);
    }
    cargarBarberia();
  }, [slug]);

  async function buscarCliente(e: React.FormEvent) {
    e.preventDefault();
    if (!barberia || !busqueda.trim()) return;
    setMensaje('');
    setTarjetaActiva(null);

    const { data: cliente } = await supabase
      .from('clientes')
      .select('id, nombre, telefono')
      .eq('telefono', busqueda.trim())
      .single();

    if (!cliente) {
      setMensaje('No se encontró ningún cliente con ese teléfono. Puedes registrarlo abajo.');
      setNuevoTelefono(busqueda.trim());
      setMostrarRegistro(true);
      return;
    }

    const { data: tarjeta } = await supabase
      .from('tarjetas')
      .select('id, qr_token, sellos_actuales')
      .eq('cliente_id', cliente.id)
      .eq('barberia_id', barberia.id)
      .single();

    if (tarjeta) {
      setTarjetaActiva({
        ...tarjeta,
        clientes: cliente,
      });
      setMostrarRegistro(false);
    } else {
      // Crear tarjeta si el cliente existe pero no tenía tarjeta en esta barbería
      const { data: nuevaTarjeta } = await supabase
        .from('tarjetas')
        .insert({
          cliente_id: cliente.id,
          barberia_id: barberia.id,
          sellos_actuales: 0,
        })
        .select('id, qr_token, sellos_actuales')
        .single();

      if (nuevaTarjeta) {
        setTarjetaActiva({
          ...nuevaTarjeta,
          clientes: cliente,
        });
      }
    }
  }

  async function registrarCliente(e: React.FormEvent) {
    e.preventDefault();
    if (!barberia || !nuevoNombre.trim() || !nuevoTelefono.trim()) return;

    const { data: clienteCreado, error: errorCliente } = await supabase
      .from('clientes')
      .insert({ nombre: nuevoNombre.trim(), telefono: nuevoTelefono.trim() })
      .select('id, nombre, telefono')
      .single();

    if (errorCliente || !clienteCreado) {
      setMensaje('Error al registrar cliente. Verifica que el teléfono no esté duplicado.');
      return;
    }

    const { data: tarjetaCreada } = await supabase
      .from('tarjetas')
      .insert({
        cliente_id: clienteCreado.id,
        barberia_id: barberia.id,
        sellos_actuales: 1,
      })
      .select('id, qr_token, sellos_actuales')
      .single();

    if (tarjetaCreada) {
      setTarjetaActiva({
        ...tarjetaCreada,
        clientes: clienteCreado,
      });
      setMostrarRegistro(false);
      setNuevoNombre('');
      setMensaje('¡Cliente registrado con su primer sello!');
    }
  }

  async function sumarSello() {
    if (!tarjetaActiva || !barberia) return;
    const nuevosSellos = tarjetaActiva.sellos_actuales + 1;

    const { error } = await supabase
      .from('tarjetas')
      .update({ sellos_actuales: nuevosSellos })
      .eq('id', tarjetaActiva.id);

    if (!error) {
      setTarjetaActiva({ ...tarjetaActiva, sellos_actuales: nuevosSellos });
      setMensaje('¡Sello agregado correctamente!');
    }
  }

  async function canjearPremio() {
    if (!tarjetaActiva) return;

    const { error } = await supabase
      .from('tarjetas')
      .update({ sellos_actuales: 0 })
      .eq('id', tarjetaActiva.id);

    if (!error) {
      setTarjetaActiva({ ...tarjetaActiva, sellos_actuales: 0 });
      setMensaje('¡Premio canjeado! La tarjeta volvió a 0 sellos.');
    }
  }

  if (cargando) {
    return (
      <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
        <p className="text-zinc-400">Cargando panel de barbería...</p>
      </main>
    );
  }

  if (!barberia) {
    return (
      <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-4">
        <p className="text-red-400">Barbería no encontrada. Verifica la URL.</p>
      </main>
    );
  }

  const listoParaCanje =
    tarjetaActiva !== null && tarjetaActiva.sellos_actuales >= barberia.sellos_meta;

  return (
    <main className="min-h-screen bg-zinc-950 text-white p-4 md:p-8">
      <div className="max-w-lg mx-auto space-y-6">
        <header className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
              Panel de Barbero
            </p>
            <h1 className="text-2xl font-bold">{barberia.nombre}</h1>
          </div>
          <div className="bg-amber-500/10 p-3 rounded-full text-amber-400">
            <Scissors className="w-6 h-6" />
          </div>
        </header>

        {/* Buscador por teléfono */}
        <form onSubmit={buscarCliente} className="flex gap-2">
          <input
            type="tel"
            placeholder="Teléfono del cliente (ej. 4431234567)"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold px-4 py-3 rounded-xl flex items-center gap-2 transition"
          >
            <Search className="w-4 h-4" />
            Buscar
          </button>
        </form>

        {mensaje && (
          <div className="bg-zinc-900 border border-amber-500/30 text-amber-300 text-sm p-3 rounded-xl">
            {mensaje}
          </div>
        )}

        {/* Tarjeta del cliente encontrado */}
        {tarjetaActiva && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-5">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold">{tarjetaActiva.clientes.nombre}</h2>
                <p className="text-sm text-zinc-400">{tarjetaActiva.clientes.telefono}</p>
              </div>
              <span className="bg-zinc-800 text-amber-400 text-xs font-semibold px-3 py-1 rounded-full">
                {tarjetaActiva.sellos_actuales} / {barberia.sellos_meta} sellos
              </span>
            </div>

            {/* Cuadrícula visual de sellos */}
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: barberia.sellos_meta }).map((_, i) => {
                const activo = i < tarjetaActiva.sellos_actuales;
                return (
                  <div
                    key={i}
                    className={`aspect-square rounded-lg flex items-center justify-center border ${
                      activo
                        ? 'bg-amber-500 border-amber-400 text-zinc-950'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                    }`}
                  >
                    {activo ? <CheckCircle2 className="w-5 h-5" /> : i + 1}
                  </div>
                );
              })}
            </div>

            {/* Botones de acción */}
            <div className="flex flex-col gap-3 pt-2">
              <button
                type="button"
                onClick={sumarSello}
                className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition"
              >
                <PlusCircle className="w-5 h-5" />
                Agregar 1 Sello
              </button>

              {listoParaCanje && (
                <button
                  type="button"
                  onClick={canjearPremio}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <Gift className="w-5 h-5" />
                  Canjear Premio ({barberia.premio_texto})
                </button>
              )}

              {tarjetaActiva.qr_token && (
                <a
                  href={`/t/${tarjetaActiva.qr_token}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-center text-xs text-zinc-400 hover:text-amber-400 underline pt-1"
                >
                  Abrir enlace de tarjeta del cliente
                </a>
              )}
            </div>
          </div>
        )}

        {/* Formulario rápido de registro */}
        {mostrarRegistro && (
          <form
            onSubmit={registrarCliente}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-amber-400 font-semibold">
              <UserPlus className="w-5 h-5" />
              <h3>Registrar Nuevo Cliente</h3>
            </div>
            <input
              type="text"
              placeholder="Nombre completo"
              value={nuevoNombre}
              onChange={(e) => setNuevoNombre(e.target.value)}
              required
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm"
            />
            <input
              type="tel"
              placeholder="Teléfono"
              value={nuevoTelefono}
              onChange={(e) => setNuevoTelefono(e.target.value)}
              required
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm"
            />
            <button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 rounded-xl transition"
            >
              Crear Tarjeta y Dar 1er Sello
            </button>
          </form>
        )}
      </div>
    </main>
  );
}