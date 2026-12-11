import type { QuizAnswerRow, QuizRoundRow } from '@/lib/types';

/** The candidate id the recipient picked most often (first wins a tie), or null with no real pick. */
export function rankWinner(rounds: QuizRoundRow[], answers: QuizAnswerRow[]): string | null {
  const counts = new Map<string, number>();
  for (const a of answers) {
    const r = rounds.find((x) => x.id === a.round_id);
    const id = r ? (a.pick === 'a' ? r.candidate_a : r.candidate_b) : null;
    if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  let best: string | null = null;
  let max = 0;
  for (const [id, n] of counts) if (n > max) { best = id; max = n; }
  return best;
}
