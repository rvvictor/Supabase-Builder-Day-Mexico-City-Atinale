import type { SupabaseClient } from '@supabase/supabase-js';
import { ensureSession } from '@/lib/supabase/client';

/** The six preloaded clues of the demo case (all flagged demo_data). */
export const DEMO_CLUES: readonly string[] = [
  'Se la pasa tomando café de especialidad y presume su cafetera de goteo.',
  'Odia los regalos genéricos; una vez devolvió una tarjeta de regalo.',
  'Empezó a hacer senderismo los domingos y no tiene buenas botas.',
  'Ama las plantas pero se le mueren las suculentas.',
  'Su chiste interno es "el duende" porque siempre llega tarde a todo.',
  'Escucha podcasts de crimen real mientras cocina.',
];

/** One tap: anonymous sign-in, demo case with 6 clues, then the live board. */
export async function quickTry(sb: SupabaseClient, navigate: (path: string) => void): Promise<string> {
  await ensureSession(sb);
  const { data: made, error } = await sb.rpc('create_case', {
    p_recipient_name: 'Mariana',
    p_relation: 'amiga',
    p_occasion: 'intercambio navideño',
    p_budget_mxn: 600,
  });
  if (error || !made) throw new Error(error?.message ?? 'No se pudo crear el caso');
  for (const body of DEMO_CLUES) {
    const { error: clueError } = await sb.from('clues').insert({ case_id: made.id, kind: 'texto', body, demo_data: true });
    if (clueError) throw new Error(clueError.message);
  }
  navigate(`/caso/${made.id}`);
  return made.id as string;
}
