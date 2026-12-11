"use client";
import { QRCodeSVG } from "qrcode.react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Clue, PageHeader, PageLayout, Stat, Surface } from "@/components/ui";
import { countPresence, listClues } from "@/features/board/board";
import { ensureSession, getSupabase } from "@/lib/supabase/client";
import type { ClueRow } from "@/lib/types";

export default function Tablero() {
  const { id } = useParams<{ id: string }>();
  const [clues, setClues] = useState<ClueRow[]>([]);
  const [agents, setAgents] = useState(0);
  const [link, setLink] = useState("");
  useEffect(() => {
    const sb = getSupabase();
    let ch: ReturnType<typeof sb.channel> | undefined;
    (async () => {
      await ensureSession(sb);
      setClues(await listClues(sb, id));
      const { data } = await sb.from("cases").select("agent_token").eq("id", id).single();
      if (data) setLink(`${window.location.origin}/agente/${data.agent_token}`);
      ch = sb.channel(`case:${id}`, { config: { presence: { key: "owner" } } })
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "clues", filter: `case_id=eq.${id}` },
          (p) => setClues((c) => [...c, p.new as ClueRow]))
        .on("presence", { event: "sync" }, () => setAgents(countPresence(ch!.presenceState() as never)))
        .subscribe();
    })();
    return () => { if (ch) sb.removeChannel(ch); };
  }, [id]);
  return (
    <PageLayout recipe="dashboard">
      <PageHeader title="Tablero del caso" sub="Las pistas llegan en vivo" />
      <Stat value={agents} label="agentes aportando ahora" />
      <Surface>
        {clues.map((c) => <Clue key={c.id} text={c.body ?? ""} from="agente" />)}
        {clues.length === 0 && <p>Aún no hay pistas. Comparte el QR.</p>}
      </Surface>
      {link && <Surface><QRCodeSVG value={link} size={240} /><p>Sé agente: {link}</p></Surface>}
    </PageLayout>
  );
}
