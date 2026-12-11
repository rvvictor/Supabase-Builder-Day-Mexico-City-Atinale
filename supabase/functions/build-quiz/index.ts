// @ts-nocheck  (Deno runtime: checked by `supabase functions serve`, not by the Next.js tsc)
// Edge Function `build-quiz`: 8 disguised "¿esto o esto?" rounds from the 3 picked candidates.
// Fallback (any Claude failure): 4 fixed rounds with fixed decoys. Rounds are written with the owner's JWT (RLS).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SYSTEM = `Diseña un quiz viral de 8 rondas "¿esto o esto?" titulado "¿Qué tipo de duende navideño eres?". Esconde 3 regalos reales.
Cada regalo real aparece una vez contra un señuelo del mismo precio y estilo; 5 rondas son de relleno divertido; las rondas con regalo real no deben destacar (mismo tono y longitud). Termina con un resultado gracioso de 2 frases.
Responde solo JSON: {"rondas":[{"a":"","b":"","candidato_a":null,"candidato_b":null}],"resultado":{"titulo":"","texto":""}}`;
const FIXED_DECOYS = ["Una taza genérica", "Una tarjeta de regalo", "Un set de chocolates", "Una vela de moda"];

Deno.serve(async (req) => {
  const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const { case_id, candidate_ids } = await req.json();
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization")! } },
  });
  const { data: picked } = await sb.from("candidates").select("id,titulo,precio_min,precio_max").in("id", candidate_ids);
  let rounds: { option_a: string; option_b: string; candidate_a: string | null; candidate_b: string | null }[];
  let resultado = null;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 1500, system: SYSTEM, messages: [{ role: "user", content: JSON.stringify(picked) }] }),
    });
    if (!res.ok) throw new Error(`claude ${res.status}`);
    const out = JSON.parse((await res.json()).content[0].text);
    if (out.rondas?.length !== 8) throw new Error("not 8 rounds");
    // Claude refers to candidates by position; map to real ids so the client never needs them.
    const idAt = (x: unknown) => (typeof x === "number" ? picked?.[x]?.id ?? null : (x as string | null));
    rounds = out.rondas.map((r: any) => ({ option_a: r.a, option_b: r.b, candidate_a: idAt(r.candidato_a), candidate_b: idAt(r.candidato_b) }));
    resultado = out.resultado;
  } catch {
    rounds = Array.from({ length: 4 }, (_, i) => {
      const real = picked![i % picked!.length];
      const decoy = FIXED_DECOYS[i % FIXED_DECOYS.length];
      return i % 2 === 0
        ? { option_a: real.titulo, option_b: decoy, candidate_a: real.id, candidate_b: null }
        : { option_a: decoy, option_b: real.titulo, candidate_a: null, candidate_b: real.id };
    });
  }
  await sb.from("quiz_rounds").delete().eq("case_id", case_id);
  await sb.from("quiz_rounds").insert(rounds.map((r, i) => ({ case_id, position: i + 1, ...r })));
  return new Response(JSON.stringify({ rondas: rounds.length, resultado }), { headers: { ...cors, "content-type": "application/json" } });
});
