'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { getSupabase } from '@/lib/supabase/client';
import { proposeWithFallback } from '@/features/candidates/propose';
import { CACHED_DEMO, DEMO_CLUE_TEXT } from '@/features/candidates/cached';
import { rankWinner } from '@/features/quiz/ranking';
import type { GiftCandidate, ProposeGiftsResponse, QuizAnswerRow, QuizRoundRow } from '@/lib/types';

type Cand = GiftCandidate & { id: string };

function Owner() {
  const caseId = useSearchParams().get('c') ?? '';
  const [cands, setCands] = useState<Cand[]>([]);
  const [cachedUsed, setCachedUsed] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [quizToken, setQuizToken] = useState<string>();
  const [therm, setTherm] = useState<number | null>(null);
  const [winner, setWinner] = useState<string | null>(null);
  const [clueText, setClueText] = useState<Record<string, string>>(DEMO_CLUE_TEXT);

  useEffect(() => {
    if (!caseId) return;
    getSupabase().from('clues').select('id,body').eq('case_id', caseId)
      .then(({ data }: { data: { id: string; body: string | null }[] | null }) => {
        if (data?.length) setClueText((m) => ({ ...m, ...Object.fromEntries(data.map((c) => [c.id, c.body ?? 'pista'])) }));
      }, () => {});
  }, [caseId]);

  async function propose() {
    setBusy(true);
    const sb = getSupabase();
    const claude = {
      async proposeGifts() {
        const { data, error } = await sb.functions.invoke('propose-gifts', { body: { case_id: caseId } });
        if (error) throw error;
        return data as ProposeGiftsResponse;
      },
    };
    const { response, cached } = await proposeWithFallback(claude, { clueIds: [] }, CACHED_DEMO);
    setCachedUsed(cached);
    setCands(response.candidatos.map((c, i) => ({ ...c, id: `${c.nivel}-${i}` })));
    setBusy(false);
  }

  async function launch() {
    setBusy(true);
    const sb = getSupabase();
    const { data: rows } = await sb.from('candidates').select('id,titulo').eq('case_id', caseId);
    const ids = (rows ?? []).filter((r: { titulo: string }) => picked.includes(cands.find((c) => c.titulo === r.titulo)?.id ?? '')).map((r: { id: string }) => r.id);
    await sb.functions.invoke('build-quiz', { body: { case_id: caseId, candidate_ids: ids.length ? ids : (rows ?? []).slice(0, 3).map((r: { id: string }) => r.id) } });
    const { data: c } = await sb.from('cases').select('quiz_token').eq('id', caseId).single();
    setQuizToken(c?.quiz_token);
    setBusy(false);
  }

  useEffect(() => {
    if (!quizToken) return;
    const sb = getSupabase();
    const t = setInterval(async () => {
      const { data: th } = await sb.rpc('thermometer', { p_case: caseId });
      setTherm(th);
      const { data: rounds } = await sb.from('quiz_rounds').select();
      const { data: answers } = await sb.from('quiz_answers').select();
      const w = rankWinner((rounds ?? []) as QuizRoundRow[], (answers ?? []) as QuizAnswerRow[]);
      if (w) {
        const { data: cand } = await sb.from('candidates').select('titulo').eq('id', w).single();
        setWinner(cand?.titulo ?? null);
      }
    }, 3000);
    return () => clearInterval(t);
  }, [quizToken, caseId]);

  const link = quizToken && typeof window !== 'undefined' ? `${window.location.origin}/quiz?t=${quizToken}` : '';

  return (
    <main className="page"><div style={{ display: 'grid', gap: 24 }}>
      <div className="page-header"><div><h1>Regalos para Mariana</h1><p>Cinco candidatos, cada uno con las pistas que lo justifican.</p></div>
        {!cands.length && <button className="btn" onClick={propose} disabled={busy || !caseId}>Proponer regalos</button>}</div>
      {cachedUsed && <span className="badge-demo">RESPUESTA GUARDADA</span>}
      {cands.map((c, i) => (
        <div key={c.id} className="surface" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 16, alignItems: 'start' }}>
          <span className="num" style={{ fontSize: 28 }}>{i + 1}</span>
          <div><h3 style={{ fontSize: 16 }}>{c.titulo}</h3><p style={{ color: 'var(--text-2)', fontSize: 14 }}>{c.porque}</p>
            <div className="legend" style={{ marginTop: 8, gap: 8 }}>{c.pistas.map((p) => <span key={p} className="chip sm">{clueText[p] ?? 'pista'}</span>)}<span className="chip sm">${c.precio_min}–{c.precio_max}</span></div></div>
          <button className="btn ghost sm" style={{ gridColumn: '2', justifySelf: 'start', ...(picked.includes(c.id) ? { borderColor: 'var(--text)' } : {}) }} aria-pressed={picked.includes(c.id)}
            onClick={() => setPicked((p) => (p.includes(c.id) ? p.filter((x) => x !== c.id) : p.length < 3 ? [...p, c.id] : p))}>
            {picked.includes(c.id) ? '✓ Elegido' : 'Elegir'}</button>
        </div>
      ))}
      {cands.length > 0 && !quizToken && <button className="btn" disabled={picked.length !== 3 || busy} onClick={launch}>Lanzar quiz a ciegas ({picked.length}/3)</button>}
      {quizToken && (
        <div className="surface" style={{ display: 'grid', gap: 12 }}>
          <h2 style={{ fontSize: 20 }}>Quiz en vivo</h2>
          <p style={{ color: 'var(--text-2)', wordBreak: 'break-all' }}>{link}</p>
          <div className="stat"><b>{therm ?? '…'}</b><span>TERMÓMETRO DE ATINADA</span></div>
          {winner && <div className="chip ok">Ella eligió: {winner}</div>}
        </div>
      )}
    </div></main>
  );
}

export default function OwnerPage() {
  return <Suspense><Owner /></Suspense>;
}
