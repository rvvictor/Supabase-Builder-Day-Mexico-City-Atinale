"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { quickTry } from "@/features/landing/quick-try";
import { Button } from "@/components/ui";

/** One tap from the landing: anonymous sign-in + demo case, then the live board. */
export default function Probar() {
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (started.current && attempt === 0) return;
    started.current = true;
    quickTry(getSupabase(), (path) => router.replace(path)).catch((e: Error) => setError(e.message));
  }, [attempt, router]);

  return (
    <main className="page" style={{ display: "grid", placeItems: "center", textAlign: "center" }}>
      {error ? (
        <div>
          <h1 style={{ fontSize: 28 }}>No se pudo abrir el caso de ejemplo</h1>
          <p style={{ color: "var(--text-2)", margin: "12px 0 24px" }}>{error}</p>
          <Button onClick={() => { setError(null); setAttempt((a) => a + 1); }}>Reintentar</Button>
        </div>
      ) : (
        <div role="status">
          <h1 style={{ fontSize: 28 }}>Armando el tablero…</h1>
          <p style={{ color: "var(--text-2)", marginTop: 12 }}>Seis pistas de tres amigos ya te esperan.</p>
        </div>
      )}
    </main>
  );
}
