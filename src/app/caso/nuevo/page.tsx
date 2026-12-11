"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, PageHeader, PageLayout, Surface } from "@/components/ui";
import { createCase } from "@/features/board/board";
import { ensureSession, getSupabase } from "@/lib/supabase/client";

export default function NuevoCaso() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const sb = getSupabase();
      await ensureSession(sb);
      const c = await createCase(sb, { recipient_name: name, budget_mxn: budget ? Number(budget) : undefined }, window.location.origin);
      router.push(`/caso/${c.id}`);
    } catch (x) { setErr((x as Error).message); }
  }
  return (
    <PageLayout recipe="flow">
      <PageHeader title="Abrir caso" sub="¿A quién le vas a atinar?" />
      <Surface>
        <form onSubmit={submit} className="stack">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre (ej. Mariana)" aria-label="Nombre" />
          <input value={budget} onChange={(e) => setBudget(e.target.value)} inputMode="numeric" placeholder="Presupuesto MXN" aria-label="Presupuesto" />
          <Button type="submit">Abrir caso</Button>
          {err && <p role="alert">{err}</p>}
        </form>
      </Surface>
    </PageLayout>
  );
}
