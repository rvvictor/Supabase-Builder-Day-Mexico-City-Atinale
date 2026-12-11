-- Demo seed: 1 case, 3 fake agents, 6 clues. Every clue is demo_data: true.
-- Fixed UUIDs keep the demo case stable.
insert into auth.users (id, aud, role, email, is_anonymous, created_at, updated_at) values
  ('00000000-0000-4000-8000-0000000000a1', 'authenticated', 'authenticated', 'demo-owner@example.invalid', true, now(), now()),
  ('00000000-0000-4000-8000-0000000000b1', 'authenticated', 'authenticated', 'demo-agente-1@example.invalid', true, now(), now()),
  ('00000000-0000-4000-8000-0000000000b2', 'authenticated', 'authenticated', 'demo-agente-2@example.invalid', true, now(), now()),
  ('00000000-0000-4000-8000-0000000000b3', 'authenticated', 'authenticated', 'demo-agente-3@example.invalid', true, now(), now())
on conflict do nothing;

insert into public.cases (id, owner_id, recipient_name, relation, occasion, occasion_date, budget_mxn, agent_token, quiz_token) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000a1',
   'Mariana', 'amiga', 'intercambio navideño', '2026-12-24', 600, 'demo-agent-token', 'demo-quiz-token')
on conflict do nothing;

insert into public.case_members (case_id, user_id, role) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000b1', 'agent'),
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000b2', 'agent'),
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000b3', 'agent')
on conflict do nothing;

insert into public.clues (id, case_id, author_id, kind, body, demo_data) values
  ('00000000-0000-4000-8000-0000000001a1', '00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000b1', 'texto', 'Se la pasa tomando café de especialidad y presume su cafetera de goteo.', true),
  ('00000000-0000-4000-8000-0000000001a2', '00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000b1', 'texto', 'Odia los regalos genéricos; una vez devolvió una tarjeta de regalo.', true),
  ('00000000-0000-4000-8000-0000000001a3', '00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000b2', 'texto', 'Empezó a hacer senderismo los domingos y no tiene buenas botas.', true),
  ('00000000-0000-4000-8000-0000000001a4', '00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000b2', 'texto', 'Ama las plantas pero se le mueren las suculentas.', true),
  ('00000000-0000-4000-8000-0000000001a5', '00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000b3', 'texto', 'Su chiste interno es "el duende" porque siempre llega tarde a todo.', true),
  ('00000000-0000-4000-8000-0000000001a6', '00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000b3', 'texto', 'Escucha podcasts de crimen real mientras cocina.', true)
on conflict do nothing;
