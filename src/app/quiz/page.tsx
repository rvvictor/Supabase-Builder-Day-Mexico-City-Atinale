'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ensureSession, getSupabase } from '@/lib/supabase/client';
import type { QuizRoundPublic } from '@/lib/types';

const TOTAL = 8;
const RESULT = { titulo: 'Duende de la Ponche Eterno', texto: 'Escoges con el corazón y con la canela. Tus amigos ya saben qué hacer contigo.' };

function Quiz() {
  const token = useSearchParams().get('t');
  const [caseId, setCaseId] = useState<string>();
  const [pos, setPos] = useState(1);
  const [round, setRound] = useState<QuizRoundPublic | null>(null);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        await ensureSession();
        const { data, error: e } = await getSupabase().rpc('join_case', { p_token: token });
        if (e) throw e;
        setCaseId(data.case_id ?? data[0]?.case_id);
      } catch { setError('Este enlace ya no sirve. Pídele uno nuevo a quien te lo mandó.'); }
    })();
  }, [token]);

  useEffect(() => {
    if (!caseId) return;
    (async () => {
      const { data } = await getSupabase().rpc('get_quiz_round', { p_case: caseId, p_position: pos });
      if (!data?.length) setDone(true); else setRound(data[0]);
    })();
  }, [caseId, pos]);

  async function pick(p: 'a' | 'b') {
    if (!round) return;
    await getSupabase().rpc('answer_round', { p_round: round.round_id, p_pick: p });
    setRound(null);
    if (pos >= TOTAL) setDone(true); else setPos(pos + 1);
  }

  return (
    <main className="page"><style>{'.navbar .seg{display:none}'}</style><div className="layout-flow" style={{ maxWidth: 1000 }}>
      <div className="page-header"><div><h1>¿Qué tipo de duende navideño eres?</h1>{!done && <p>Ronda {pos} de {TOTAL} · elige sin pensar</p>}</div></div>
      {error && <div className="surface">{error}</div>}
      {!error && !token && <div className="surface">Abre el enlace que te mandaron.</div>}
      {!done && (
        <>
          <div className="therm" style={{ marginBottom: 24 }}><i style={{ width: `${((pos - 1) / TOTAL) * 100}%` }} /></div>
          {round ? (
            <div className="cols" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 12 }}>
              <button className="opt" onClick={() => pick('a')} style={{ minHeight: 420, cursor: 'pointer', color: 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24, background: 'var(--surface)', border: '2px solid var(--line)', font: '600 20px var(--font-display)' }}>{round.option_a}</button>
              <button className="opt hot" onClick={() => pick('b')} style={{ minHeight: 420, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24, background: 'var(--accent)', color: 'var(--accent-ink)', border: '2px solid var(--accent)', font: '600 20px var(--font-display)' }}>{round.option_b}</button>
            </div>
          ) : caseId && <p style={{ color: 'var(--text-2)' }}>Cargando ronda…</p>}
        </>
      )}
      {done && !error && (
        <div className="surface"><h2 style={{ fontSize: 28 }}>{RESULT.titulo}</h2><p style={{ marginTop: 12 }}>{RESULT.texto}</p></div>
      )}
    </div></main>
  );
}

export default function QuizPage() {
  return <Suspense><Quiz /></Suspense>;
}
