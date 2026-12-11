import { describe, expect, it } from 'vitest';
import { FakeSupabase } from '@/lib/fakes/fake-supabase';
import { createCase, joinAsAgent, addClue, listClues, countPresence } from '@/features/board/board';

describe('board', () => {
  it('owner_creates_case_and_gets_agent_link', async () => {
    const db = new FakeSupabase();
    const res = await createCase(db.as('owner'), { recipient_name: 'Mariana' }, 'https://atinale.test');
    expect(res.agentLink).toBe(`https://atinale.test/agente/${res.agent_token}`);
    expect(res.id).toBeTruthy();
  });
  it('agent_joins_by_link_without_account', async () => {
    const db = new FakeSupabase();
    const c = await createCase(db.as('owner'), { recipient_name: 'Mariana' }, 'https://x');
    const j = await joinAsAgent(db.as('anon-1'), c.agent_token);
    expect(j.role).toBe('agent');
    expect(j.recipient_name).toBe('Mariana');
  });
  it('new_clue_appears_on_owner_board', async () => {
    const db = new FakeSupabase();
    const c = await createCase(db.as('owner'), { recipient_name: 'Mariana' }, 'https://x');
    const j = await joinAsAgent(db.as('a1'), c.agent_token);
    await addClue(db.as('a1'), j.case_id, 'le encanta el café');
    const board = await listClues(db.as('owner'), c.id);
    expect(board.map((x) => x.body)).toEqual(['le encanta el café']);
  });
  it('agent_sees_only_own_clues', async () => {
    const db = new FakeSupabase();
    const c = await createCase(db.as('owner'), { recipient_name: 'Mariana' }, 'https://x');
    await joinAsAgent(db.as('a1'), c.agent_token);
    await joinAsAgent(db.as('a2'), c.agent_token);
    await addClue(db.as('a1'), c.id, 'uno');
    await addClue(db.as('a2'), c.id, 'dos');
    expect((await listClues(db.as('a1'), c.id)).map((x) => x.body)).toEqual(['uno']);
    expect(await listClues(db.as('owner'), c.id)).toHaveLength(2);
  });
  it('presence_counts_active_agents', () => {
    const state = { k1: [{ role: 'agent' }], k2: [{ role: 'agent' }], k3: [{ role: 'owner' }] };
    expect(countPresence(state)).toBe(2);
  });
});
