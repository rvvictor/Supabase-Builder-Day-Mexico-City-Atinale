import type { GiftCandidate } from '@/lib/types';

export interface DraftRound { option_a: string; option_b: string; candidate_a: string | null; candidate_b: string | null }

/** Fixed decoys for the 4-round fallback when `build-quiz` (Claude) gives none. */
export const FIXED_DECOYS = ['Una taza genérica', 'Una tarjeta de regalo', 'Un set de chocolates', 'Una vela de moda'];

/** 8 rounds, each real candidate against a decoy; sides alternate so position never gives the gift away. 4 fixed rounds as fallback. */
export function buildQuizRounds(picked: (GiftCandidate & { id: string })[], decoys: string[]): DraftRound[] {
  if (picked.length === 0) return [];
  const claudeDecoys = decoys.length > 0;
  const pool = claudeDecoys ? decoys : FIXED_DECOYS;
  const total = claudeDecoys ? 8 : 4;
  return Array.from({ length: total }, (_, i) => {
    const real = picked[i % picked.length];
    const decoy = pool[i % pool.length];
    return i % 2 === 0
      ? { option_a: real.titulo, option_b: decoy, candidate_a: real.id, candidate_b: null }
      : { option_a: decoy, option_b: real.titulo, candidate_a: null, candidate_b: real.id };
  });
}
