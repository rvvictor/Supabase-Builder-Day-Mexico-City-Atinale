import Link from 'next/link';

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-4xl font-bold">Atínale</h1>
      <p className="text-lg">Tus amigos saben qué le gusta. Ella sabe qué quiere. Atínale junta las dos cosas sin que nadie se entere.</p>
      <Link href="/caso/nuevo" className="rounded-full bg-black px-6 py-3 font-semibold text-white">
        Crear caso
      </Link>
    </main>
  );
}
