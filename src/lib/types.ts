// Row and RPC contract for Atínale. Source of truth: supabase/migrations/0001_base.sql
export type CaseRole = 'owner' | 'agent' | 'recipient';
export type ClueKind = 'texto' | 'foto' | 'voz';
export type Pick = 'a' | 'b';

export interface CaseRow {
  id: string;
  owner_id: string;
  recipient_name: string;
  relation: string | null;
  occasion: string | null;
  occasion_date: string | null;
  budget_mxn: number | null;
  agent_token: string;
  quiz_token: string;
  created_at: string;
}

export interface CaseMemberRow {
  case_id: string;
  user_id: string;
  role: CaseRole;
}

export interface ClueRow {
  id: string;
  case_id: string;
  author_id: string;
  kind: ClueKind;
  body: string | null;
  media_path: string | null;
  demo_data: boolean;
  created_at: string;
}

export interface CandidateRow {
  id: string;
  case_id: string;
  nivel: string;
  titulo: string;
  porque: string | null;
  clue_ids: string[];
  precio_min: number | null;
  precio_max: number | null;
  busqueda: string | null;
  created_at: string;
}

export interface QuizRoundRow {
  id: string;
  case_id: string;
  position: number;
  option_a: string;
  option_b: string;
  candidate_a: string | null; // null = señuelo
  candidate_b: string | null;
}

export interface QuizAnswerRow {
  round_id: string;
  recipient_id: string;
  pick: Pick;
  answered_at: string;
}

export interface GiftHistoryRow {
  id: string;
  owner_id: string;
  person_label: string;
  title: string;
  given_on: string | null;
  reaction: string | null;
}

export interface PoolContributionRow {
  id: string;
  case_id: string;
  user_id: string;
  amount_mxn: number;
}

// ---- RPC contract ----
export interface CreateCaseArgs {
  p_recipient_name: string;
  p_relation?: string | null;
  p_occasion?: string | null;
  p_occasion_date?: string | null;
  p_budget_mxn?: number | null;
}
export interface CreateCaseResult { id: string; agent_token: string; quiz_token: string }

export interface JoinCaseArgs { p_token: string }
export interface JoinCaseResult {
  case_id: string;
  role: 'agent' | 'recipient';
  recipient_name: string | null; // null for the recipient
}

export interface GetQuizRoundArgs { p_case: string; p_position: number }
// Never exposes candidate_a / candidate_b: the recipient cannot tell real gifts from decoys.
export interface QuizRoundPublic { round_id: string; position: number; option_a: string; option_b: string }

export interface AnswerRoundArgs { p_round: string; p_pick: Pick }
export interface ThermometerArgs { p_case: string }

export interface RpcContract {
  create_case: { args: CreateCaseArgs; returns: CreateCaseResult };
  join_case: { args: JoinCaseArgs; returns: JoinCaseResult };
  get_quiz_round: { args: GetQuizRoundArgs; returns: QuizRoundPublic[] };
  answer_round: { args: AnswerRoundArgs; returns: null };
  thermometer: { args: ThermometerArgs; returns: number | null };
}
export type RpcName = keyof RpcContract;

// ---- Edge Function `propose-gifts` response ----
export interface GiftCandidate {
  nivel: 'práctico' | 'emocional' | 'inesperado' | 'experiencia' | 'detalle económico';
  titulo: string;
  porque: string;
  pistas: string[]; // clue ids
  precio_min: number;
  precio_max: number;
  busqueda: string;
}
export interface ProposeGiftsResponse { candidatos: GiftCandidate[]; falta: string[] }
