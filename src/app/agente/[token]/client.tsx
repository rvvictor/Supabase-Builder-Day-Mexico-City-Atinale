"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, PageHeader, PageLayout, Surface } from "@/components/ui";
import { addClue, joinAsAgent } from "@/features/board/board";
import { ensureSession, getSupabase } from "@/lib/supabase/client";

export default function Agente() {
  const { token } = useParams<{ token: string }>();
  const [caseId, setCaseId] = useState("");
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [sent, setSent] = useState(0);
  const [err, setErr] = useState("");
  useEffect(() => {
    (async () => {
      try {
        const sb = getSupabase();
        await ensureSession(sb);
        const j = await joinAsAgent(sb, token);
        setCaseId(j.case_id); setName(j.recipient_name ?? "");
        sb.channel(`case:${j.case_id}`, { config: { presence: { key: crypto.randomUUID() } } })
          .subscribe((s) => { if (s === "SUBSCRIBED") void sb.channel(`case:${j.case_id}`).track({ role: "agent" }); });
      } catch (x) { setErr((x as Error).message); }
    })();
  }, [token]);
  async function send(e: React.FormEvent) {
    e.preventDefault();
    try { await addClue(getSupabase(), caseId, text); setText(""); setSent((n) => n + 1); }
    catch (x) { setErr((x as Error).message); }
  }
  return (
    <PageLayout recipe="flow">
      <PageHeader title={name ? `Ayúdame a atinarle a ${name}` : "Sé agente"} sub="Suelta una pista, sin cuenta" />
      <Surface>
        <form onSubmit={send} className="stack">
          <textarea required value={text} onChange={(e) => setText(e.target.value)} placeholder="Algo que le encanta, odia o ya tiene" aria-label="Pista" />
          <Button type="submit" disabled={!caseId}>Enviar pista</Button>
          {sent > 0 && <p>Pistas enviadas: {sent}</p>}
          {err && <p role="alert">{err}</p>}
        </form>
      </Surface>
    </PageLayout>
  );
}
