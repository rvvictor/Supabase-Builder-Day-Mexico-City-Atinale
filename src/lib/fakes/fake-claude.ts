import type { GiftCandidate, ProposeGiftsResponse } from '@/lib/types';

const LEVELS: GiftCandidate['nivel'][] = ['práctico', 'emocional', 'inesperado', 'experiencia', 'detalle económico'];

/** Deterministic stand-in for the `propose-gifts` Edge Function (Claude). */
export class FakeClaude {
  failNext = false;

  async proposeGifts(input: { clueIds: string[]; budget_mxn?: number }): Promise<ProposeGiftsResponse> {
    if (this.failNext) {
      this.failNext = false;
      throw new Error('FakeClaude: simulated failure');
    }
    const budget = input.budget_mxn ?? 600;
    const ids = input.clueIds;
    return {
      candidatos: LEVELS.map((nivel, i) => ({
        nivel,
        titulo: `Regalo ${nivel} (demo)`,
        porque: `Apoyado en las pistas ${ids[i % ids.length] ?? '-'} y ${ids[(i + 1) % ids.length] ?? '-'}`,
        pistas: [ids[i % ids.length], ids[(i + 1) % ids.length]].filter(Boolean),
        precio_min: nivel === 'detalle económico' ? 50 : Math.round(budget * 0.4),
        precio_max: nivel === 'detalle económico' ? Math.round(budget * 0.24) : budget,
        busqueda: `regalo ${nivel} mercado libre`,
      })),
      falta: [],
    };
  }
}
