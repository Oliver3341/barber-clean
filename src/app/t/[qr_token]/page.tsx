import { supabase } from '@/lib/supabase';
import StampCardClient from '@/components/StampCardClient';

interface PageProps {
  params: {
    qr_token: string;
  };
}

export const dynamic = 'force-dynamic';

export default async function TarjetaTokenPage({ params }: PageProps) {
  const { data: tarjeta } = await supabase
    .from('tarjetas')
    .select(`
      id,
      sellos_actuales,
      clientes ( nombre ),
      barberias ( nombre, sellos_meta, premio_texto )
    `)
    .eq('qr_token', params.qr_token)
    .single();

  if (!tarjeta) {
    return (
      <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-4">
        <p className="text-zinc-400">Tarjeta no encontrada o enlace inválido.</p>
      </main>
    );
  }

  const cliente = Array.isArray(tarjeta.clientes)
    ? tarjeta.clientes[0]
    : tarjeta.clientes;
  const barberia = Array.isArray(tarjeta.barberias)
    ? tarjeta.barberias[0]
    : tarjeta.barberias;

  return (
    <main className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <StampCardClient
        clienteNombre={cliente?.nombre || 'Cliente'}
        barberiaNombre={barberia?.nombre || 'Barbería'}
        sellosActuales={tarjeta.sellos_actuales || 0}
        sellosMeta={barberia?.sellos_meta || 5}
        premioTexto={barberia?.premio_texto || 'Corte de cortesía'}
      />
    </main>
  );
}