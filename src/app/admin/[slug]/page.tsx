import StampCardClient from '@/components/StampCardClient';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4">
      <StampCardClient
        clienteNombre="Cliente Demo"
        barberiaNombre="Barbería Elite"
        sellosActuales={3}
        sellosMeta={5}
        premioTexto="Corte gratis + arreglo de barba"
      />
    </main>
  );
}