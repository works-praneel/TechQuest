-- Run as the postgres role on a TEST database, after all migrations.
-- Everything is rolled back at the end. Any failed check stops the script.
begin;
insert into auth.users(id,email,raw_user_meta_data) values
 ('00000000-0000-0000-0000-0000000000a1','a@test.local','{"username":"sec_test_a"}');
insert into public.hint_definitions(subject_id,node_id,tier,title,content,token_cost)
 select id,'agent-101',1,'t','t',1 from public.subjects where slug='agentic-ai';

create function pg_temp.denied(q text) returns void language plpgsql as $$
declare n bigint;
begin
  begin
    execute q; get diagnostics n = row_count;
  exception when insufficient_privilege then return;
  end;
  if n > 0 then raise exception 'ALLOWED but should be denied: %', q; end if;
end $$;
create function pg_temp.ok(c boolean, label text) returns void language plpgsql as $$
begin if c is not true then raise exception 'FAILED: %', label; end if; raise notice 'PASS %', label; end $$;

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',true);
set local role authenticated;

do $$
declare s uuid; good jsonb; bad jsonb; r jsonb;
begin
  select id into s from public.subjects where slug='agentic-ai';
  perform pg_temp.denied('update public.profiles set subscription_tier=''pro''');
  perform pg_temp.ok(not public.admin_has_access(), 'normal user is not admin');
  perform pg_temp.denied('select * from public.node_quiz_answers');
  perform pg_temp.denied(format('select public.complete_node(%L,''agent-101'',100)', s));
  perform pg_temp.ok(true, 'billing, answers and complete_node blocked');

  -- every agentic-ai placeholder answer is option 0
  select jsonb_object_agg(id::text,0), jsonb_object_agg(id::text,9) into good, bad
    from public.node_quizzes where subject_id=s and node_id='agent-101';

  r := public.submit_quiz(s,'agent-101',bad);
  perform pg_temp.ok((r->>'passed')='false' and (r->>'xp_awarded')='0', 'failed quiz awards nothing');
  perform pg_temp.ok(not exists(select 1 from public.user_progressions where streak_days>0), 'failed quiz gives no streak');

  begin
    perform public.submit_quiz(s,'agent-102',(select jsonb_object_agg(id::text,0) from public.node_quizzes where subject_id=s and node_id='agent-102'));
    raise exception 'FAILED: prerequisite skipped';
  exception when invalid_parameter_value then raise notice 'PASS prerequisite enforced';
  end;

  perform public.save_node_progress(s,'[{"node_id":"agent-103","status":"in_progress","attempts":0,"best_score":100,"lives_lost":0,"hints_used":0,"time_spent_seconds":0,"version":1}]');
  begin
    perform public.save_node_progress(s,'[{"node_id":"agent-101","status":"completed","attempts":0,"best_score":0,"lives_lost":0,"hints_used":0,"time_spent_seconds":0,"version":9}]');
    raise exception 'FAILED: client marked completion';
  exception when invalid_parameter_value then raise notice 'PASS client cannot mark completion';
  end;
  perform pg_temp.ok((select best_score=0 from public.node_progress where node_id='agent-103'), 'client score ignored');

  r := public.submit_quiz(s,'agent-101',good);
  perform pg_temp.ok((r->>'xp_awarded')='112' and (r->>'streak_days')='1', 'pass awards node XP and streak');
  perform pg_temp.ok((select wallet->>'xp'='112' and total_xp=112 from public.user_progressions where subject_id=s), 'XP counted once');
  r := public.submit_quiz(s,'agent-101',good);
  perform pg_temp.ok((r->>'xp_awarded')='0', 'repeat awards nothing');

  perform public.spend_hint(s,'agent-101',1);
  perform public.consume_lives(s,1);
  perform public.restore_lives(s);
  perform public.save_game_session(null,s,'{}','{}','{}','{}','agent-101',1);
  perform pg_temp.ok(true, 'other RPCs run');
end $$;
rollback;
