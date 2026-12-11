import type { ProposeGiftsResponse } from '@/lib/types';

export interface GiftProposer {
  proposeGifts(input: { clueIds: string[]; budget_mxn?: number }): Promise<ProposeGiftsResponse>;
}

/** Calls Claude (Edge Function `propose-gifts`); if it fails or returns fewer than 5, serves the cached demo answer. */
export async function proposeWithFallback(
  claude: GiftProposer,
  input: { clueIds: string[]; budget_mxn?: number },
  cached: ProposeGiftsResponse,
): Promise<{ response: ProposeGiftsResponse; cached: boolean }> {
  try {
    const response = await claude.proposeGifts(input);
    if (response.candidatos.length === 5) return { response, cached: false };
  } catch {
    // fall through to the cached answer
  }
  return { response: cached, cached: true };
}
