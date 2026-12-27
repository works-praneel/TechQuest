-- Phase 3: server-side quiz grading.
-- Questions are PLACEHOLDERS copied from the old LessonPage.tsx: the same three
-- per subject on every lesson node. Replace them when real content is written.

create table public.node_quizzes (
  id uuid primary key default uuid_generate_v4(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  node_id text not null,
  order_index integer not null,
  question text not null,
  options jsonb not null,
  unique (subject_id, node_id, order_index)
);

create table public.node_quiz_answers (
  node_quiz_id uuid primary key references public.node_quizzes(id) on delete cascade,
  correct_answer integer not null
);

alter table public.node_quizzes enable row level security;
alter table public.node_quiz_answers enable row level security;

create policy "node_quizzes are publicly readable" on public.node_quizzes
  for select to anon, authenticated using (true);
revoke insert, update, delete on public.node_quizzes from anon, authenticated;
revoke all on public.node_quiz_answers from anon, authenticated;

with q (slug, order_index, question, options, correct_answer) as (
  values
    ('blockchain', 0, 'What gas token is used for ETH transactions?', '["Ether (ETH)", "Gasoline", "Tokens"]'::jsonb, 0),
    ('blockchain', 1, 'Which consensus mechanism secures Ethereum?', '["Proof of Work", "Proof of Stake", "Centralized Authority"]'::jsonb, 1),
    ('blockchain', 2, 'What ensures immutability in a blockchain?', '["Cryptographic hashing", "Plain text", "Mutable records"]'::jsonb, 0),
    ('agentic-ai', 0, 'What is the primary component of an AI agent?', '["Neural Network", "Decision Engine", "Learning Model"]'::jsonb, 0),
    ('agentic-ai', 1, 'Which framework enables multi-agent communication?', '["LangGraph", "React", "Vue"]'::jsonb, 0),
    ('agentic-ai', 2, 'What determines agent decision-making?', '["LLM reasoning", "Static rules", "Random choice"]'::jsonb, 0),
    ('iot', 0, 'Which sensor measures environmental temperature?', '["Temperature Sensor", "Motion Sensor", "Light Sensor"]'::jsonb, 0),
    ('iot', 1, 'What protocol connects IoT devices?', '["MQTT", "HTTP", "SMTP"]'::jsonb, 0),
    ('iot', 2, 'How is data transmitted in IoT?', '["Wireless networks", "Physical cables", "Manual entry"]'::jsonb, 0),
    ('cybersecurity', 0, 'What is the most common web vulnerability?', '["SQL Injection", "CSS", "HTML"]'::jsonb, 0),
    ('cybersecurity', 1, 'Which tool scans for network threats?', '["Nmap", "Chrome", "Excel"]'::jsonb, 0),
    ('cybersecurity', 2, 'What ensures data confidentiality?', '["Encryption", "Compression", "Hashing"]'::jsonb, 0),
    ('system-design', 0, 'How do you scale a database horizontally?', '["Sharding", "Vertical scaling", "Caching"]'::jsonb, 0),
    ('system-design', 1, 'What is a CDN used for?', '["Content Delivery", "Database", "Caching"]'::jsonb, 0),
    ('system-design', 2, 'How do you handle high traffic?', '["Load Balancing", "Single server", "Manual routing"]'::jsonb, 0)
), inserted as (
  insert into public.node_quizzes (subject_id, node_id, order_index, question, options)
  select s.id, n.node_id, q.order_index, q.question, q.options
  from q
  join public.subjects s on s.slug = q.slug
  join public.skill_nodes n on n.subject_id = s.id and n.content_type = 'lesson'
  returning id, subject_id, order_index
)
insert into public.node_quiz_answers (node_quiz_id, correct_answer)
select i.id, q.correct_answer
from inserted i
join public.subjects s on s.id = i.subject_id
join q on q.slug = s.slug and q.order_index = i.order_index;

-- p_answers is {"<node_quizzes.id>": <option index>, ...}
create or replace function public.submit_quiz(p_subject_id uuid, p_node_id text, p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_total integer;
  v_correct integer;
  v_score integer;
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_result jsonb := '{}'::jsonb;
  v_streak integer;
begin
  if v_user is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' then
    raise exception 'answers must be a JSON object' using errcode = '22023';
  end if;

  select count(*), count(*) filter (where p_answers ->> q.id::text = a.correct_answer::text)
    into v_total, v_correct
  from public.node_quizzes q
  join public.node_quiz_answers a on a.node_quiz_id = q.id
  where q.subject_id = p_subject_id and q.node_id = p_node_id;

  if v_total = 0 then
    raise exception 'no quiz for this node' using errcode = 'P0002';
  end if;

  v_score := (v_correct * 100) / v_total;

  if v_score >= 70 then
    -- also checks prerequisites and awards XP only once
    v_result := public.complete_node(p_subject_id, p_node_id, v_score);

    update public.user_progressions
    set streak_days = case
          when last_streak_at = v_today then streak_days
          when last_streak_at = v_today - 1 then streak_days + 1
          else 1
        end,
        last_streak_at = v_today
    where user_id = v_user and subject_id = p_subject_id
    returning streak_days into v_streak;
  end if;

  return jsonb_build_object(
    'score', v_score,
    'passed', v_score >= 70,
    'xp_awarded', coalesce((v_result ->> 'xp_awarded')::integer, 0),
    'total_xp', v_result -> 'total_xp',
    'level', v_result -> 'level',
    'streak_days', v_streak
  );
end;
$$;

revoke all on function public.submit_quiz(uuid, text, jsonb) from public, anon;
grant execute on function public.submit_quiz(uuid, text, jsonb) to authenticated, service_role;

-- XP can now only be earned through submit_quiz
revoke all on function public.complete_node(uuid, text, integer, integer, integer, integer)
  from public, anon, authenticated;
