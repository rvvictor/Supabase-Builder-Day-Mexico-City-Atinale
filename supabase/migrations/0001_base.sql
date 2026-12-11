-- Atínale · base schema, RLS (owner / agent / recipient) and RPCs.
-- Contract consumed by ATI-003 (board) and ATI-004 (candidates + quiz).
create extension if not exists vector with schema extensions;
create type public.case_role as enum ('owner', 'agent', 'recipient');

create table public.cases (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  recipient_name text not null,
  relation text,
  occasion text,
  occasion_date date,
  budget_mxn int,
  agent_token text unique not null default replace(gen_random_uuid()::text, '-', ''),
  quiz_token  text unique not null default replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz default now()
);

create table public.case_members (
  case_id uuid references public.cases on delete cascade,
  user_id uuid references auth.users on delete cascade,
  role public.case_role not null,
  primary key (case_id, user_id)
);

create table public.clues (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases on delete cascade,
  author_id uuid not null default auth.uid(),
  kind text not null check (kind in ('texto', 'foto', 'voz')),
  body text,
  media_path text,
  demo_data boolean not null default false,
  created_at timestamptz default now()
);

create table public.candidates (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases on delete cascade,
  nivel text not null,
  titulo text not null,
  porque text,
  clue_ids uuid[] not null default '{}',
  precio_min int,
  precio_max int,
  busqueda text,
  embedding extensions.vector(384),
  created_at timestamptz default now()
);

create table public.quiz_rounds (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases on delete cascade,
  position int not null,
  option_a text not null,
  option_b text not null,
  candidate_a uuid,  -- null = señuelo
  candidate_b uuid
);

create table public.quiz_answers (
  round_id uuid references public.quiz_rounds on delete cascade,
  recipient_id uuid default auth.uid(),
  pick text not null check (pick in ('a', 'b')),
  answered_at timestamptz default now(),
  primary key (round_id, recipient_id)
);

create table public.gift_history (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  person_label text not null,
  title text not null,
  given_on date,
  reaction text,
  embedding extensions.vector(384)
);

create table public.pool_contributions (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases on delete cascade,
  user_id uuid not null default auth.uid(),
  amount_mxn int not null check (amount_mxn > 0)
);

-- ¿Qué rol tengo en este caso? Base de todas las políticas
create function public.my_role(c uuid) returns public.case_role
language sql stable security definer set search_path = '' as $$
  select role from public.case_members
  where case_id = c and user_id = (select auth.uid())
$$;

-- Al crear un caso, el creador queda como dueño
create function public.add_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.case_members values (new.id, new.owner_id, 'owner');
  return new;
end $$;
create trigger on_case_created after insert on public.cases
for each row execute function public.add_owner();

alter table public.cases              enable row level security;
alter table public.case_members       enable row level security;
alter table public.clues              enable row level security;
alter table public.candidates         enable row level security;
alter table public.quiz_rounds        enable row level security;
alter table public.quiz_answers       enable row level security;
alter table public.gift_history       enable row level security;
alter table public.pool_contributions enable row level security;

create policy "dueño crea" on public.cases for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "dueño lee" on public.cases for select to authenticated
  using (public.my_role(id) = 'owner');

create policy "mi fila o soy dueño" on public.case_members for select to authenticated
  using (user_id = (select auth.uid()) or public.my_role(case_id) = 'owner');

create policy "dueño ve todo, agente lo suyo" on public.clues for select to authenticated
  using (public.my_role(case_id) = 'owner' or author_id = (select auth.uid()));
create policy "dueño y agentes aportan" on public.clues for insert to authenticated
  with check (public.my_role(case_id) in ('owner', 'agent')
              and author_id = (select auth.uid()));

create policy "solo dueño ve candidatos" on public.candidates for select to authenticated
  using (public.my_role(case_id) = 'owner');
create policy "solo dueño escribe candidatos" on public.candidates for insert to authenticated
  with check (public.my_role(case_id) = 'owner');

create policy "solo dueño ve rondas" on public.quiz_rounds for select to authenticated
  using (public.my_role(case_id) = 'owner');
create policy "solo dueño escribe rondas" on public.quiz_rounds for insert to authenticated
  with check (public.my_role(case_id) = 'owner');
-- la subconsulta ya pasa por el RLS de quiz_rounds: solo el dueño la satisface
create policy "dueño ve respuestas" on public.quiz_answers for select to authenticated
  using (exists (select 1 from public.quiz_rounds r where r.id = round_id));

create policy "mi historial" on public.gift_history for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy "dueño y agentes ven cooperacha" on public.pool_contributions for select to authenticated
  using (public.my_role(case_id) in ('owner', 'agent'));
create policy "dueño y agentes aportan a la cooperacha" on public.pool_contributions for insert to authenticated
  with check (public.my_role(case_id) in ('owner', 'agent') and user_id = (select auth.uid()));

-- ============ RPC ============

-- Abrir un caso: crea el caso (el trigger agrega al dueño) y devuelve los tokens
create function public.create_case(
  p_recipient_name text, p_relation text default null, p_occasion text default null,
  p_occasion_date date default null, p_budget_mxn int default null
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.cases;
begin
  if (select auth.uid()) is null then raise exception 'no autorizado'; end if;
  insert into public.cases (owner_id, recipient_name, relation, occasion, occasion_date, budget_mxn)
  values ((select auth.uid()), p_recipient_name, p_relation, p_occasion, p_occasion_date, p_budget_mxn)
  returning * into c;
  return jsonb_build_object('id', c.id, 'agent_token', c.agent_token, 'quiz_token', c.quiz_token);
end $$;

-- Entrar por link: decide si eres agente o destinataria según el token
create function public.join_case(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.cases; r public.case_role;
begin
  if (select auth.uid()) is null then raise exception 'no autorizado'; end if;
  select * into c from public.cases where agent_token = p_token;
  if found then r := 'agent';
  else
    select * into c from public.cases where quiz_token = p_token;
    if not found then raise exception 'link inválido'; end if;
    r := 'recipient';
  end if;
  insert into public.case_members values (c.id, (select auth.uid()), r)
  on conflict do nothing;
  -- la destinataria nunca recibe el nombre del caso ni el del dueño
  return jsonb_build_object('case_id', c.id, 'role', r,
    'recipient_name', case when r = 'agent' then c.recipient_name end);
end $$;

-- El quiz sin revelar qué opciones son regalos reales: una ronda por posición
create function public.get_quiz_round(p_case uuid, p_position int)
returns table (round_id uuid, "position" int, option_a text, option_b text)
language sql stable security definer set search_path = '' as $$
  select id, position, option_a, option_b from public.quiz_rounds
  where case_id = p_case and position = p_position
    and public.my_role(p_case) = 'recipient'
$$;

create function public.answer_round(p_round uuid, p_pick text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.my_role((select case_id from public.quiz_rounds where id = p_round))
     is distinct from 'recipient' then raise exception 'no autorizado'; end if;
  insert into public.quiz_answers (round_id, recipient_id, pick)
  values (p_round, (select auth.uid()), p_pick) on conflict do nothing;
end $$;

-- Termómetro: 35 pistas + 25 agentes + 15 variedad + 25 prueba a ciegas
create function public.thermometer(p_case uuid) returns int
language sql stable security definer set search_path = '' as $$
  select least(100,
      least(35, (select count(*) from public.clues where case_id = p_case) * 5)
    + least(25, (select count(*) from public.case_members
                  where case_id = p_case and role = 'agent') * 8)
    + least(15, (select count(distinct kind) from public.clues where case_id = p_case) * 5)
    + case when (select count(*) from public.quiz_answers a
                 join public.quiz_rounds q on q.id = a.round_id
                 where q.case_id = p_case) >= 6 then 25 else 0 end)::int
  where public.my_role(p_case) = 'owner'
$$;

-- Memoria anti-repetición con pgvector
create function public.similar_gifts(q extensions.vector(384), threshold float default 0.85)
returns table (title text, given_on date, similarity float)
language sql stable set search_path = '' as $$
  select title, given_on, 1 - (embedding operator(extensions.<=>) q)
  from public.gift_history
  where owner_id = (select auth.uid())
    and 1 - (embedding operator(extensions.<=>) q) > threshold
  order by embedding operator(extensions.<=>) q
  limit 3
$$;

-- Anonymous users hold role `authenticated`; anon must not call the RPCs
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;

-- Realtime: el dueño recibe pistas y respuestas en vivo (Realtime respeta RLS)
alter publication supabase_realtime add table public.clues, public.quiz_answers;
