import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FakeSupabase } from '@/lib/fakes/fake-supabase';
import { FakeClaude } from '@/lib/fakes/fake-claude';

const seed = readFileSync('supabase/seed.sql', 'utf8');
const clueRows = [...seed.matchAll(/^\s*\('[^']+', '[^']+', '([^']+)', 'texto', '.*', (true|false)\)[,;]?\s*$/gm)];

describe('seed.sql', () => {
  it('seed_has_six_clues_from_three_agents', () => {
    expect(clueRows).toHaveLength(6);
    expect(new Set(clueRows.map((m) => m[1])).size).toBe(3);
  });
  it('seed_clues_are_marked_demo_data', () => {
    expect(clueRows.length).toBeGreaterThan(0);
    expect(clueRows.every((m) => m[2] === 'true')).toBe(true);
  });
});

describe('fakes', () => {
  it('fake_supabase_hides_clues_from_recipient', async () => {
    const db = new FakeSupabase();
    const owner = db.as('owner-1');
    const { data: made } = await owner.rpc('create_case', { p_recipient_name: 'Mariana' });
    const agent = db.as('agent-1');
    await agent.rpc('join_case', { p_token: made.agent_token });
    await agent.from('clues').insert({ case_id: made.id, kind: 'texto', body: 'le gusta el café' });
    const recipient = db.as('recipient-1');
    const { data: joined } = await recipient.rpc('join_case', { p_token: made.quiz_token });
    expect(joined.recipient_name).toBeNull();
    expect((await recipient.from('clues').select()).data).toHaveLength(0);
    expect((await recipient.from('quiz_rounds').select()).data).toHaveLength(0);
    expect((await agent.from('clues').select()).data).toHaveLength(1);
    expect((await owner.from('clues').select()).data).toHaveLength(1);
  });
  it('fake_claude_returns_five_candidates', async () => {
    const res = await new FakeClaude().proposeGifts({ clueIds: ['c1', 'c2', 'c3'], budget_mxn: 600 });
    expect(res.candidatos).toHaveLength(5);
    expect(new Set(res.candidatos.map((c) => c.nivel)).size).toBe(5);
    expect(res.candidatos.every((c) => c.pistas.length >= 2)).toBe(true);
  });
});
