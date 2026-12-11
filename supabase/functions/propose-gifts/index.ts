// @ts-nocheck  (Deno runtime: checked by `supabase functions serve`, not by the Next.js tsc)
// Edge Function `propose-gifts`: 5 tiered candidates, each backed by >= 2 clues. Runs with the caller's JWT so RLS applies.
// Secret ANTHROPIC_API_KEY lives only in the function's secrets, never in the client.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SYSTEM = `Eres un detective de regalos. Propón exactamente 5 regalos, uno por nivel: práctico, emocional, inesperado, experiencia y detalle económico.
Reglas: cada regalo se apoya en al menos 2 pistas distintas (cítalas por id); prohibido lo genérico (tarjetas de regalo, "un libro", ropa, tazas con frase); respeta el presupuesto en MXN, el detalle económico cuesta menos del 25%; no inventes productos ni ligas, da una búsqueda para Mercado Libre; si faltan pistas para un nivel dilo en "falta".
Responde solo JSON: {"candidatos":[{"nivel":"","titulo":"","porque":"","pistas":[""],"precio_min":0,"precio_max":0,"busqueda":""}],"falta":[""]}`;

Deno.serve(async (req) => {
  const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { case_id } = await req.json();
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization")! } },
    });
    const { data: c } = await sb.from("cases").select("budget_mxn,occasion").eq("id", case_id).single();
    const { data: clues } = await sb.from("clues").select("id,body").eq("case_id", case_id);
    if (!clues?.length) return new Response(JSON.stringify({ error: "sin pistas" }), { status: 422, headers: cors });
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-5-5", max_tokens: 1800, system: SYSTEM,
        messages: [{ role: "user", content: JSON.stringify({ presupuesto_mxn: c?.budget_mxn ?? 600, ocasion: c?.occasion, pistas: clues }) }],
      }),
    });
    if (!res.ok) throw new Error(`claude ${res.status}`);
    const out = JSON.parse((await res.json()).content[0].text);
    if (out.candidatos?.length !== 5) throw new Error("not 5 candidates");
    await sb.from("candidates").insert(out.candidatos.map((k: any) => ({
      case_id, nivel: k.nivel, titulo: k.titulo, porque: k.porque, clue_ids: k.pistas,
      precio_min: k.precio_min, precio_max: k.precio_max, busqueda: k.busqueda,
    })));
    return new Response(JSON.stringify(out), { headers: { ...cors, "content-type": "application/json" } });
  } catch (e) {
    // The client shows the cached demo answer on any non-200.
    return new Response(JSON.stringify({ error: String(e) }), { status: 502, headers: cors });
  }
});
