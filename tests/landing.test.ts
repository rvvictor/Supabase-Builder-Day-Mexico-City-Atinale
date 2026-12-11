import { describe, expect, it } from 'vitest';
import { FakeSupabase } from '@/lib/fakes/fake-supabase';
import { quickTry } from '@/features/landing/quick-try';

/** FakeSupabase session plus a minimal anonymous auth, so we can count sign-ins. */
function makeClient(db: FakeSupabase, user = 'anon-1') {
  const base = db.as(user);
  const calls = { signIn: 0, getSession: 0 };
  let session: unknown = null;
  const auth = {
    getSession: async () => { calls.getSession++; return { data: { session } }; },
    signInAnonymously: async () => {
      calls.signIn++;
      session = { user: { id: user } };
      return { data: { session }, error: null };
    },
  };
  return { sb: { ...base, auth } as never, calls };
}

describe('quick try', () => {
  it('quick_try_signs_in_anonymously_without_login', async () => {
    const db = new FakeSupabase();
    const { sb, calls } = makeClient(db);
    await quickTry(sb, () => {});
    expect(calls.signIn).toBe(1);
    expect(db.members.some((m) => m.user_id === 'anon-1' && m.role === 'owner')).toBe(true);
  });

  it('quick_try_creates_demo_case_with_six_clues', async () => {
    const db = new FakeSupabase();
    const { sb } = makeClient(db);
    await quickTry(sb, () => {});
    expect(db.cases).toHaveLength(1);
    expect(db.clues).toHaveLength(6);
    expect(db.clues.every((c) => c.demo_data === true && c.kind === 'texto' && c.case_id === db.cases[0].id)).toBe(true);
    expect(new Set(db.clues.map((c) => c.body)).size).toBe(6);
  });

  it('quick_try_redirects_to_the_board', async () => {
    const db = new FakeSupabase();
    const { sb } = makeClient(db);
    const seen: string[] = [];
    await quickTry(sb, (path) => seen.push(path));
    expect(seen).toEqual([`/caso/${db.cases[0].id}`]);
  });

  it('quick_try_surfaces_failures_without_redirecting', async () => {
    const db = new FakeSupabase();
    const { sb } = makeClient(db);
    (sb as { rpc: unknown }).rpc = async () => ({ data: null, error: { message: 'boom' } });
    const seen: string[] = [];
    await expect(quickTry(sb, (p) => seen.push(p))).rejects.toThrow('boom');
    expect(seen).toEqual([]);
  });
});
