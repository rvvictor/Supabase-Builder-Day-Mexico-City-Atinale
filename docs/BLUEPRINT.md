# Regalo Radar — Blueprint completo

Dec 10, 2026 · @sebastian

## Resumen

**Atínale** (nombre de trabajo) es un detective de regalos. Junta pistas de una persona desde varios ángulos, propone regalos y los valida a ciegas con la propia persona, sin arruinar la sorpresa.

**Frase de pitch:** "Tus amigos saben qué le gusta. Ella sabe qué quiere. Atínale junta las dos cosas sin que nadie se entere."

- **Problema:** regalamos por categoría ("hombre, 30, tecnología") y terminamos en una tarjeta de regalo o en algo que acaba en un cajón. Una sola persona no conoce todos los gustos de alguien, pero sus amigos juntos sí.
- **Por qué hoy:** es diciembre, temporada de intercambios y posadas. Todos en la sala tienen un regalo pendiente.
- **Qué lo hace distinto:** no es un chat que recomienda cosas. Son tres tipos de persona conectadas por la base de datos, y el secreto lo guarda Postgres con RLS, no el frontend.
- **Las tres ideas que nadie más tiene:** el expediente colaborativo (los amigos aportan pistas), la prueba a ciegas (la persona elige su propio regalo sin saberlo) y la memoria anti-repetición (nunca regalas lo mismo dos veces).

## Los tres actores

&#91;embedded content: los 3 actores · qué ve y qué aporta cada uno\]

Los agentes alimentan el expediente, tú ves todo en vivo y Mariana solo toca el quiz. Postgres decide qué puede leer cada quien.

## Las funciones

Las tres primeras son el producto; las demás lo convierten en algo que la gente usa cada año.

### 1. Expediente colaborativo

Abres un "caso" para Mariana y mandas un link de **agente** a 2–5 personas que la conocen. Ellos entran sin crear cuenta y sueltan pistas: un texto, una foto de algo que le encantó, una nota de voz.

- Las pistas llegan en vivo a tu tablero de detective, con un contador de agentes activos.
- Claude agrupa las pistas en señales: gustos, frustraciones diarias, lo que ya tiene, lo que odia.
- Claude detecta huecos ("nadie sabe qué se compró últimamente") y se los pregunta a los agentes.
- Cada agente ve solo sus propias pistas. Mariana nunca puede ver su expediente, aunque tenga el link.

### 2. Prueba a ciegas (la función estrella)

Eliges tus 3 candidatos favoritos y Atínale los esconde dentro de un quiz viral, por ejemplo "¿Qué tipo de duende navideño eres?".

- Son 8 rondas de "¿esto o esto?". Cada candidato real se enfrenta a señuelos del mismo precio y estilo, y hay rondas de relleno divertidas.
- Mariana juega pensando que es un test cualquiera y al final recibe su resultado gracioso para compartir.
- Tú ves sus respuestas en vivo y un ranking de cuál de tus candidatos ganó.
- El link se lo puede mandar un agente, para que no sospeche de ti.
- Su sesión solo puede leer las opciones del quiz, nunca cuáles son regalos reales. Eso lo garantiza la base de datos.

### 3. Termómetro de atinada

Un puntaje de 0 a 100 de qué tan bien conoces a la persona para este regalo. Sube con la cantidad y variedad de pistas, con el número de agentes y con la confirmación de la prueba a ciegas. Arriba de 80 el regalo queda marcado como "Atinado". Lo calcula una función de Postgres, así que no se puede inflar desde el cliente.

### 4. Memoria anti-repetición

Cada regalo que das queda en tu historial. Cuando aparece un candidato nuevo, se compara por significado con lo que ya diste y con lo que dio el grupo:

- "Muy parecido a la taza que le diste en 2025."
- "En el intercambio familiar alguien ya le regaló algo así."

Usa embeddings generados dentro de Supabase y pgvector, sin ninguna API externa.

### 5. Radar de fechas

Guardas cumpleaños, aniversarios y fechas de intercambio. Una tarea programada revisa las fechas todos los días:

- 21 días antes: "Faltan 3 semanas para Mariana. Tu expediente tiene 2 pistas, pide más." Además vuelve a avisar a los agentes.
- 7 días antes: si no has elegido regalo, te propone uno con lo que ya hay.
- El día: te recuerda mandar la tarjeta.

### 6. Cooperacha en vivo

Para regalos en grupo: cada amigo compromete una cantidad y todos ven en vivo la barra de avance hacia el precio del regalo. El pago va por Stripe en modo de prueba, lo que conecta con los créditos de Stripe del premio global.

### 7. Entrega con revelación

La tarjeta del regalo trae un QR. Mariana lo escanea y ve una página animada con:

- El mensaje que Claude redactó en tu tono, con las bromas internas que salieron de las pistas.
- Las notas de voz de los agentes.
- La revelación del twist: "¿Te acuerdas del quiz del duende? Ahí elegiste tu regalo."
- Un botón de "¿Le atinaron?". Su reacción alimenta la memoria del regalo.

### 8. Modo intercambio

El sorteo de intercambio de la propuesta anterior, como puerta de entrada:

- El sorteo forma un solo ciclo, así que nadie se saca a sí mismo.
- Nadie, ni el organizador, puede ver quién le toca a quién.
- Cada participante es agente del expediente de los demás, así que todos llegan con pistas.
- Cada intercambio trae entre 10 y 30 usuarios nuevos.

## Flujo de usuario

El recorrido completo, desde abrir el caso hasta el siguiente cumpleaños:

1. **Abres el caso.** Escribes nombre, relación, ocasión, fecha y presupuesto en MXN. Entras como usuario anónimo y puedes guardar tu cuenta después.
2. **Das tus primeras pistas.** Mínimo 3, en texto libre.
3. **Reclutas agentes.** Compartes el link por WhatsApp. Cada agente entra sin cuenta y solo ve el formulario de pistas.
4. **Las pistas llegan en vivo.** Claude las agrupa en señales y le pregunta a los agentes lo que falta.
5. **Recibes 5 candidatos escalonados:** práctico, emocional, inesperado, experiencia y detalle económico. Cada uno trae:
   - El porqué, citando las pistas.
   - Un rango de precio.
   - Una búsqueda lista para Mercado Libre o Amazon.
   - Un aviso si se parece a algo que ya regalaste.
6. **Lanzas la prueba a ciegas.** Eliges 3 candidatos y te sale un link de quiz para que se lo mande un agente.
7. **Mariana juega el quiz.** Tú ves sus respuestas en vivo y el ranking de candidatos.
8. **Eliges el regalo.** El termómetro sube; si es regalo en grupo, abres la cooperacha.
9. **Preparas la entrega.** Claude redacta la tarjeta en 3 tonos y se genera el QR de revelación con las notas de voz.
10. **Cierras el ciclo.** El día del regalo Mariana escanea, ve la revelación y marca "¿Le atinaron?". El regalo pasa al historial y el radar agenda la siguiente fecha.

## Arquitectura en Supabase

Supabase es el motor del producto y no solo dónde se guardan los datos: el secreto, el tiempo real, la memoria y el radar viven ahí. Las filas con \* son el núcleo para el demo.

| Servicio | Para qué se usa | Por qué lo nota el equipo de Supabase |
| --- | --- | --- |
| Anonymous Sign-ins \* | Agentes y destinataria entran sin cuenta, pero con identidad real | Cero fricción y RLS sigue funcionando |
| Row Level Security \* | Tres roles por caso: dueño, agente y destinataria | El secreto lo garantiza Postgres; ni el admin lo ve |
| Funciones de base de datos (RPC) \* | Unirse por link, servir el quiz sin revelar candidatos, termómetro, sorteo | La lógica sensible corre en el servidor |
| Realtime: Postgres Changes \* | Pistas y respuestas del quiz apareciendo en vivo | El tablero del detective se mueve solo |
| Realtime: Presence \* | "3 agentes aportando ahora" | Se siente vivo desde el primer segundo |
| Edge Functions \* | Llamadas a Claude: señales, candidatos, quiz disfrazado, tarjeta | Las claves nunca llegan al cliente |
| Supabase AI (gte-small) + pgvector | Embeddings de regalos para la memoria anti-repetición | Embeddings dentro de Supabase, sin API externa |
| Storage (bucket privado) | Fotos y notas de voz de las pistas | Las políticas de Storage usan los mismos roles |
| pg\_cron + Queues (pgmq) | Radar de fechas, recordatorios a agentes, purga de fotos | Trabajo programado sin servidor propio |
| Realtime: Broadcast | Barra de la cooperacha y revelación sincronizada | Eventos efímeros sin escribir en la base |
| Triggers | Nueva pista → recalcular termómetro y señales | La base reacciona sola |

## Modelo de datos y RLS

Todo gira en torno a una tabla de membresías con tres roles por caso. Cada política pregunta "¿qué rol tienes en este caso?" y nada más.

| Tabla | Qué guarda | Quién la lee |
| --- | --- | --- |
| `cases` | Persona, relación, ocasión, fecha, presupuesto, tokens de agente y de quiz | Solo el dueño |
| `case_members` | `case_id`, `user_id`, `role` (owner, agent, recipient) | Tu propia fila; el dueño ve todas |
| `clues` | Pistas: texto, foto o voz, con su autor | Dueño todas; cada agente las suyas; destinataria ninguna |
| `candidates` | Regalo, nivel, porqué, rango de precio, búsqueda, embedding | Solo el dueño |
| `quiz_rounds` | 8 rondas con opción A, opción B y a qué candidato corresponde cada una | Solo el dueño; la destinataria recibe las rondas por RPC, sin los candidatos |
| `quiz_answers` | Ronda, respuesta y hora | La destinataria inserta por RPC; el dueño lee en vivo |
| `gift_history` | Regalos dados, fecha, reacción, embedding | Solo el dueño |
| `pool_contributions` | Cooperacha: quién pone cuánto | Dueño y agentes del caso |

### SQL base

```sql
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

alter table public.cases        enable row level security;
alter table public.case_members enable row level security;
alter table public.clues        enable row level security;
alter table public.quiz_rounds  enable row level security;
alter table public.quiz_answers enable row level security;
alter table public.gift_history enable row level security;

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

create policy "solo dueño ve rondas" on public.quiz_rounds for select to authenticated
  using (public.my_role(case_id) = 'owner');
create policy "dueño ve respuestas" on public.quiz_answers for select to authenticated
  using (exists (select 1 from public.quiz_rounds r where r.id = round_id));
  -- la subconsulta ya pasa por el RLS de quiz_rounds: solo el dueño la satisface

create policy "mi historial" on public.gift_history for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
```

### Funciones RPC (la lógica sensible)

```sql
-- Entrar por link: decide si eres agente o destinataria según el token
create function public.join_case(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.cases; r public.case_role;
begin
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

-- El quiz sin revelar qué opciones son regalos reales
create function public.get_quiz(p_case uuid)
returns table (round_id uuid, "position" int, option_a text, option_b text)
language sql stable security definer set search_path = '' as $$
  select id, position, option_a, option_b from public.quiz_rounds
  where case_id = p_case and public.my_role(p_case) = 'recipient'
  order by position
$$;

create function public.answer_quiz(p_round uuid, p_pick text) returns void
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

-- Realtime: el dueño recibe pistas y respuestas en vivo (Realtime respeta RLS)
alter publication supabase_realtime add table public.clues, public.quiz_answers;
```

### Storage

Bucket privado `clues`, con la ruta `{case_id}/{archivo}`. Las políticas reutilizan `my_role`:

```sql
create policy "dueño ve medios" on storage.objects for select to authenticated
  using (bucket_id = 'clues'
         and public.my_role(((storage.foldername(name))[1])::uuid) = 'owner');
create policy "agentes suben medios" on storage.objects for insert to authenticated
  with check (bucket_id = 'clues'
         and public.my_role(((storage.foldername(name))[1])::uuid) in ('owner', 'agent'));
```

Los usuarios anónimos tienen el rol `authenticated`, así que todas estas políticas les aplican sin código extra. Ojo: así también podrían crear casos; si molesta, se filtra con el claim `is_anonymous` del JWT.

## Edge Functions y Claude

Son cinco funciones y todas devuelven JSON estricto, para que el frontend solo pinte. Cada una se llama con el JWT del usuario, así RLS sigue aplicando dentro de la función.

| Función | Entrada | Salida | Modelo |
| --- | --- | --- | --- |
| `extract-signals` | Pistas del caso | Señales por categoría + huecos a preguntar a los agentes | `claude-haiku-5-5` |
| `propose-gifts` | Señales, presupuesto, ocasión | 5 candidatos escalonados + alerta de repetición | `claude-sonnet-5-5` |
| `build-quiz` | 3 candidatos elegidos | 8 rondas disfrazadas + resultado gracioso del quiz | `claude-haiku-5-5` |
| `write-card` | Regalo, pistas, tono | Tarjeta en 3 tonos con bromas internas | `claude-sonnet-5-5` |
| `radar` (cron diario) | Fechas próximas | Mensajes en la cola de recordatorios | Sin Claude |

### `propose-gifts`: prompt

```text
Eres un detective de regalos. Recibes señales sobre una persona, sacadas de pistas
que dieron quienes la conocen. Propón exactamente 5 regalos, uno por nivel:
práctico, emocional, inesperado, experiencia y detalle económico.

Reglas:
- Cada regalo debe apoyarse en al menos 2 pistas distintas; cítalas por id.
- Prohibido lo genérico: tarjetas de regalo, "un libro", "ropa", tazas con frase.
- Respeta el presupuesto en MXN; el detalle económico cuesta menos del 25%.
- No inventes productos ni ligas: da una búsqueda lista para Mercado Libre.
- Si las pistas no alcanzan para un nivel, dilo en "falta" en vez de rellenar.

Responde solo JSON:
{"candidatos":[{"nivel":"","titulo":"","porque":"","pistas":[""],
  "precio_min":0,"precio_max":0,"busqueda":""}],"falta":[""]}
```

### `build-quiz`: prompt

```text
Diseña un quiz viral de 8 rondas "¿esto o esto?" con el título
"¿Qué tipo de duende navideño eres?". Esconde dentro 3 regalos reales.

Reglas:
- Cada regalo real aparece una vez, contra un señuelo del mismo precio y estilo,
  para que la elección diga algo real.
- 5 rondas son de relleno divertido ("¿ponche o champurrado?").
- Las rondas con regalo real no deben destacar: mismo tono, misma longitud.
- Al final, un resultado gracioso de 2 frases que dé ganas de compartir.

Responde solo JSON:
{"rondas":[{"a":"","b":"","candidato_a":null,"candidato_b":null}],
 "resultado":{"titulo":"","texto":""}}
```

### Memoria anti-repetición dentro de la Edge Function

Los embeddings salen del modelo integrado de Supabase, sin llamar a ninguna API externa:

```ts
const session = new Supabase.ai.Session('gte-small');

for (const c of candidatos) {
  const embedding = await session.run(`${c.titulo}. ${c.porque}`, {
    mean_pool: true,
    normalize: true,
  });
  const { data: parecidos } = await supabase.rpc('similar_gifts', {
    q: embedding,
    threshold: 0.85,
  });
  c.repetido = parecidos?.[0] ?? null; // "Muy parecido a la taza de 2025"
}
```

### Radar con pg\_cron y Queues

```sql
select pgmq.create('recordatorios');

select cron.schedule('radar-diario', '0 9 * * *', $$
  select pgmq.send('recordatorios',
    jsonb_build_object('case_id', id, 'dias', occasion_date - current_date))
  from public.cases
  where occasion_date - current_date in (21, 7, 0)
$$);
```

Una Edge Function lee la cola y manda el correo o el mensaje. Otra tarea semanal borra las fotos y notas de voz de casos entregados hace más de 30 días.

## MVP para 90 minutos

El demo necesita cuatro cosas: expediente en vivo, candidatos, prueba a ciegas y la prueba de RLS. Todo lo demás se muestra como SQL ya escrito o queda para después.

| Minuto | Qué se construye | Supabase |
| --- | --- | --- |
| 0–10 | Repo nuevo público, proyecto, SQL base + RPC pegados de este documento, anonymous sign-ins activado | Database, RLS, Auth |
| 10–30 | Crear caso, link de agente, formulario de pistas, tablero en vivo con contador de agentes | Realtime Changes + Presence |
| 30 | **Deploy en Vercel y subir la entrada.** Se vota desde el minuto 1; la app se sigue mejorando detrás del mismo link | — |
| 30–45 | `extract-signals` y `propose-gifts`, tarjetas de los 5 candidatos | Edge Functions |
| 45–65 | `build-quiz`, pantalla del quiz para la destinataria, ranking en vivo para el dueño | RPC + Realtime |
| 65–75 | Termómetro y, si da tiempo, memoria anti-repetición con 3 regalos precargados | RPC, pgvector, Supabase AI |
| 75–85 | Pulir el tablero, QR grande en pantalla, `cron.schedule` del radar (una línea) | pg\_cron |
| 85–90 | Ensayar el demo dos veces | — |

**Fuera del MVP:** cooperacha con Stripe, notas de voz, página de revelación con QR, modo intercambio y la cola de recordatorios. En el pitch se mencionan como lo que sigue.

**Si algo se cae:**

- Si Claude tarda en el escenario: cachea en la tabla la última respuesta del caso del demo.
- Si nadie aporta pistas desde la sala: deja precargadas 6 pistas de 3 agentes falsos.
- Si la prueba a ciegas no está lista al minuto 65: haz el quiz con 4 rondas fijas y deja Claude solo para los candidatos.

## Guion de demo

El golpe del demo es el twist: la persona juega el quiz primero y después se entera de que ahí eligió su regalo.

**Mientras se vota (en la sala):** tu laptop muestra un QR con "Sé agente: ayúdame a atinarle al regalo de alguien de aquí". La gente que se acerca suelta una pista y ve el tablero moverse. Así cada visita a tu mesa termina en un voto.

**En el escenario (unos 3 minutos):**

1. **0:00 Gancho.** "¿Cuántos tienen un intercambio esta semana y no saben qué regalar?" Esperas las manos.
2. **0:15 El quiz.** Le pides a un voluntario que escanee un QR y juegue "¿Qué tipo de duende navideño eres?". No explicas nada más; su resultado gracioso sale en pantalla.
3. **0:45 El expediente.** Muestras el caso de ese voluntario. Las pistas las dieron sus amigos en la sala mientras se votaba, o están precargadas.
4. **1:15 Los candidatos.** Aparecen los 5 regalos, cada uno con las pistas que lo justifican.
5. **1:45 El twist.** "El quiz que acabas de jugar era la prueba a ciegas." Muestras qué candidato ganó con sus respuestas y cómo el termómetro pasa de 60 a 90.
6. **2:15 La prueba de RLS.** Ejecutas con la sesión del voluntario `select * from clues` y `select * from quiz_rounds`: ambas regresan 0 filas. "Ella no puede ver su expediente ni saber cuáles eran los regalos. No lo esconde mi frontend: lo garantiza Postgres."
7. **2:40 Cierre.** "Tus amigos saben qué le gusta. Ella sabe qué quiere. Atínale junta las dos cosas sin que nadie se entere."

## Negocio, riesgos y siguientes pasos

La gente llega con intención de compra inmediata, así que la monetización más directa es la afiliación en el momento de comprar.

**Cómo gana dinero:**

- Comisión de afiliado en Mercado Libre y Amazon México cuando compras el regalo elegido.
- Una comisión pequeña por cada cooperacha cobrada.
- Plan Pro: radar ilimitado, historial familiar compartido e intercambios de más de 20 personas.

**Cómo crece solo:**

- Cada caso recluta de 2 a 5 agentes que ya probaron el producto.
- El resultado del quiz se comparte, y cada persona que lo comparte puede abrir su propio quiz.
- Cada intercambio trae entre 10 y 30 usuarios de golpe.
- El radar trae a la gente de vuelta en cada fecha.

**Riesgos y cómo se cubren:**

| Riesgo | Mitigación |
| --- | --- |
| Privacidad: juntar información de alguien sin que lo sepa | Solo pistas de personas cercanas, nada de scraping de redes. Las fotos se borran 30 días después de la entrega. La revelación le cuenta todo a la persona |
| La destinataria se da cuenta del quiz | El link lo manda un agente, el quiz es divertido por sí mismo y las rondas reales no destacan |
| Claude inventa productos o precios | Da búsquedas, no ligas, y rangos de precio en vez de precios exactos |
| El alcance no cabe en 90 minutos | El corte del MVP de arriba y los respaldos precargados |

**Por decidir:**

- Nombre final: Atínale u otro.
- ¿Quién manda el quiz por defecto: un agente o el dueño con un mensaje disfrazado?
- ¿Web responsiva o PWA instalable desde el primer día?
- ¿La revelación con QR entra al demo como cierre visual?
