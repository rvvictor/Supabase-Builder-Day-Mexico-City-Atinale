import { describe, expect, it } from 'vitest';
import { FakeSupabase } from '@/lib/fakes/fake-supabase';
import { FakeClaude } from '@/lib/fakes/fake-claude';
import { proposeWithFallback } from '@/features/candidates/propose';
import { buildQuizRounds } from '@/features/quiz/build';
import { rankWinner } from '@/features/quiz/ranking';
import type { GiftCandidate, ProposeGiftsResponse, QuizRoundRow } from '@/lib/types';

const cached: ProposeGiftsResponse = {
  candidatos: Array.from({ length: 5 }, (_, i) => ({
    nivel: (['práctico', 'emocional', 'inesperado', 'experiencia', 'detalle económico'] as const)[i],
    titulo: `Caché ${i}`, porque: 'respuesta guardada', pistas: ['c1', 'c2'], precio_min: 100, precio_max: 300, busqueda: 'x',
  })),
  falta: [],
};

const picked = (n: number): (GiftCandidate & { id: string })[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `cand-${i}`, nivel: 'emocional', titulo: `Regalo real ${i}`, porque: 'p', pistas: ['c1', 'c2'], precio_min: 200, precio_max: 400, busqueda: 'b',
  }));

describe('candidates', () => {
  it('proposes_five_candidates_with_justifying_clues', async () => {
    const { response, cached: fromCache } = await proposeWithFallback(new FakeClaude(), { clueIds: ['c1', 'c2', 'c3'], budget_mxn: 600 }, cached);
    expect(fromCache).toBe(false);
    expect(response.candidatos).toHaveLength(5);
    expect(response.candidatos.every((c) => c.pistas.length >= 2)).toBe(true);
  });
  it('falls_back_to_cached_candidates_when_claude_fails', async () => {
    const claude = new FakeClaude();
    claude.failNext = true;
    const { response, cached: fromCache } = await proposeWithFallback(claude, { clueIds: ['c1', 'c2'] }, cached);
    expect(fromCache).toBe(true);
    expect(response).toEqual(cached);
  });
});

describe('quiz', () => {
  it('quiz_never_reveals_which_options_are_real_gifts', async () => {
    const rounds = buildQuizRounds(picked(3), ['Una bufanda genérica', 'Un set de tazas', 'Unas velas de moda']);
    expect(rounds).toHaveLength(8);
    // every round has exactly one real candidate against a decoy, and sides are shuffled
    expect(rounds.every((r) => (r.candidate_a === null) !== (r.candidate_b === null))).toBe(true);
    expect(rounds.some((r) => r.candidate_a !== null) && rounds.some((r) => r.candidate_b !== null)).toBe(true);
    // the public RPC never exposes the candidate columns
    const db = new FakeSupabase();
    const owner = db.as('o');
    const { data: made } = await owner.rpc('create_case', { p_recipient_name: 'Mariana' });
    for (const [i, r] of rounds.entries()) await owner.from('quiz_rounds').insert({ case_id: made.id, position: i + 1, ...r });
    const rec = db.as('r');
    await rec.rpc('join_case', { p_token: made.quiz_token });
    const { data } = await rec.rpc('get_quiz_round', { p_case: made.id, p_position: 1 });
    expect(Object.keys(data[0]).sort()).toEqual(['option_a', 'option_b', 'position', 'round_id']);
  });
  it('quiz_falls_back_to_four_fixed_rounds_without_decoys', () => {
    expect(buildQuizRounds(picked(3), [])).toHaveLength(4);
  });
  it('ranking_picks_candidate_chosen_most', () => {
    const rounds: QuizRoundRow[] = [
      { id: 'r1', case_id: 'c', position: 1, option_a: 'a', option_b: 'b', candidate_a: 'cand-1', candidate_b: null },
      { id: 'r2', case_id: 'c', position: 2, option_a: 'a', option_b: 'b', candidate_a: null, candidate_b: 'cand-1' },
      { id: 'r3', case_id: 'c', position: 3, option_a: 'a', option_b: 'b', candidate_a: 'cand-0', candidate_b: null },
    ];
    const answers = [
      { round_id: 'r1', recipient_id: 'x', pick: 'a' as const, answered_at: '' },
      { round_id: 'r2', recipient_id: 'x', pick: 'b' as const, answered_at: '' },
      { round_id: 'r3', recipient_id: 'x', pick: 'b' as const, answered_at: '' },
    ];
    expect(rankWinner(rounds, answers)).toBe('cand-1');
    expect(rankWinner(rounds, [])).toBeNull();
  });
  it('recipient_reads_zero_clues_and_zero_rounds', async () => {
    const db = new FakeSupabase();
    const owner = db.as('o');
    const { data: made } = await owner.rpc('create_case', { p_recipient_name: 'Mariana' });
    await owner.from('clues').insert({ case_id: made.id, kind: 'texto', body: 'le gusta el café' });
    await owner.from('quiz_rounds').insert({ case_id: made.id, position: 1, option_a: 'a', option_b: 'b' });
    const rec = db.as('r');
    await rec.rpc('join_case', { p_token: made.quiz_token });
    expect((await rec.from('clues').select()).data).toHaveLength(0);
    expect((await rec.from('quiz_rounds').select()).data).toHaveLength(0);
  });
});
