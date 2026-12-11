/* eslint-disable @typescript-eslint/no-explicit-any */
import type { CaseMemberRow, CaseRole, CaseRow, ClueRow, QuizAnswerRow, QuizRoundRow } from '@/lib/types';

type Result<T = any> = Promise<{ data: T; error: { message: string } | null }>;
const ok = async <T,>(data: T): Result<T> => ({ data, error: null });
const fail = async (message: string): Result<null> => ({ data: null, error: { message } });
let seq = 0;
const uid = () => `fake-${++seq}`;

/** In-memory model of the three-role RLS: owner sees all, agent only own clues, recipient nothing. */
export class FakeSupabase {
  cases: CaseRow[] = [];
  members: CaseMemberRow[] = [];
  clues: ClueRow[] = [];
  rounds: QuizRoundRow[] = [];
  answers: QuizAnswerRow[] = [];

  roleOf(user: string, caseId: string): CaseRole | undefined {
    return this.members.find((m) => m.case_id === caseId && m.user_id === user)?.role;
  }

  as(user: string): any {
    const db = this;
    const visible = (table: string): any[] => {
      switch (table) {
        case 'cases': return db.cases.filter((c) => db.roleOf(user, c.id) === 'owner');
        case 'case_members': return db.members.filter((m) => m.user_id === user || db.roleOf(user, m.case_id) === 'owner');
        case 'clues': return db.clues.filter((c) => db.roleOf(user, c.case_id) === 'owner' || c.author_id === user);
        case 'quiz_rounds': return db.rounds.filter((r) => db.roleOf(user, r.case_id) === 'owner');
        case 'quiz_answers': return db.answers.filter((a) => visible('quiz_rounds').some((r) => r.id === a.round_id));
        default: return [];
      }
    };
    return {
      from: (table: string) => ({
        select: () => ok(visible(table)),
        insert: async (row: any) => {
          if (table === 'clues') {
            const role = db.roleOf(user, row.case_id);
            if (role !== 'owner' && role !== 'agent') return fail('row-level security');
            db.clues.push({ id: uid(), author_id: user, media_path: null, demo_data: false, created_at: new Date().toISOString(), body: null, ...row });
            return ok(null);
          }
          if (table === 'quiz_rounds' && db.roleOf(user, row.case_id) === 'owner') {
            db.rounds.push({ id: uid(), candidate_a: null, candidate_b: null, ...row });
            return ok(null);
          }
          return fail('row-level security');
        },
      }),
      rpc: async (name: string, args: any = {}) => {
        switch (name) {
          case 'create_case': {
            const c: CaseRow = {
              id: uid(), owner_id: user, recipient_name: args.p_recipient_name, relation: args.p_relation ?? null,
              occasion: args.p_occasion ?? null, occasion_date: args.p_occasion_date ?? null, budget_mxn: args.p_budget_mxn ?? null,
              agent_token: uid(), quiz_token: uid(), created_at: new Date().toISOString(),
            };
            db.cases.push(c);
            db.members.push({ case_id: c.id, user_id: user, role: 'owner' });
            return ok({ id: c.id, agent_token: c.agent_token, quiz_token: c.quiz_token });
          }
          case 'join_case': {
            const byAgent = db.cases.find((c) => c.agent_token === args.p_token);
            const c = byAgent ?? db.cases.find((c) => c.quiz_token === args.p_token);
            if (!c) return fail('link inválido');
            const role: CaseRole = byAgent ? 'agent' : 'recipient';
            if (!db.roleOf(user, c.id)) db.members.push({ case_id: c.id, user_id: user, role });
            return ok({ case_id: c.id, role, recipient_name: role === 'agent' ? c.recipient_name : null });
          }
          case 'get_quiz_round': {
            if (db.roleOf(user, args.p_case) !== 'recipient') return ok([]);
            return ok(db.rounds.filter((r) => r.case_id === args.p_case && r.position === args.p_position)
              .map((r) => ({ round_id: r.id, position: r.position, option_a: r.option_a, option_b: r.option_b })));
          }
          case 'answer_round': {
            const r = db.rounds.find((r) => r.id === args.p_round);
            if (!r || db.roleOf(user, r.case_id) !== 'recipient') return fail('no autorizado');
            if (!db.answers.some((a) => a.round_id === r.id && a.recipient_id === user)) {
              db.answers.push({ round_id: r.id, recipient_id: user, pick: args.p_pick, answered_at: new Date().toISOString() });
            }
            return ok(null);
          }
          case 'thermometer': {
            const id = args.p_case;
            if (db.roleOf(user, id) !== 'owner') return ok(null);
            const clues = db.clues.filter((c) => c.case_id === id);
            const agents = db.members.filter((m) => m.case_id === id && m.role === 'agent').length;
            const answered = db.answers.filter((a) => db.rounds.find((r) => r.id === a.round_id)?.case_id === id).length;
            return ok(Math.min(100, Math.min(35, clues.length * 5) + Math.min(25, agents * 8)
              + Math.min(15, new Set(clues.map((c) => c.kind)).size * 5) + (answered >= 6 ? 25 : 0)));
          }
          default: return fail(`unknown rpc ${name}`);
        }
      },
    };
  }
}
