/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ClueRow, CreateCaseArgs, CreateCaseResult, JoinCaseResult } from '@/lib/types';

export async function createCase(
  sb: any,
  input: { recipient_name: string; relation?: string; occasion?: string; occasion_date?: string; budget_mxn?: number },
  origin: string,
): Promise<CreateCaseResult & { agentLink: string }> {
  const args: CreateCaseArgs = {
    p_recipient_name: input.recipient_name, p_relation: input.relation, p_occasion: input.occasion,
    p_occasion_date: input.occasion_date, p_budget_mxn: input.budget_mxn,
  };
  const { data, error } = await sb.rpc('create_case', args);
  if (error) throw new Error(error.message);
  return { ...data, agentLink: `${origin}/agente/${data.agent_token}` };
}

export async function joinAsAgent(sb: any, token: string): Promise<JoinCaseResult> {
  const { data, error } = await sb.rpc('join_case', { p_token: token });
  if (error) throw new Error(error.message);
  return data;
}

export async function addClue(sb: any, caseId: string, body: string) {
  const { error } = await sb.from('clues').insert({ case_id: caseId, kind: 'texto', body });
  if (error) throw new Error(error.message);
}

export async function listClues(sb: any, caseId: string): Promise<ClueRow[]> {
  const { data, error } = await sb.from('clues').select();
  if (error) throw new Error(error.message);
  return (data as ClueRow[]).filter((c) => c.case_id === caseId);
}

/** Realtime Presence state ({key: [meta]}) → number of agents contributing now. */
export function countPresence(state: Record<string, { role?: string }[]>): number {
  return Object.values(state).flat().filter((m) => m.role === 'agent').length;
}
