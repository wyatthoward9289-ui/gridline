-- When a state semifinal goes final, put its winner into that bracket's state final,
-- so the winning school's verified coach can report the final too.
create or replace function public.advance_winner() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  win_name text; win_school text; final_id text := new.bracket_id || '-f';
begin
  if new.round <> 'State semifinals' or new.status <> 'final' or new.score_a is null or new.score_b is null or new.score_a = new.score_b then
    return new;
  end if;
  if new.score_a > new.score_b then win_name := new.team_a; win_school := new.school_a;
  else win_name := new.team_b; win_school := new.school_b; end if;
  if new.id like '%-sf1' then
    update public.playoff_games set team_a = win_name, school_a = win_school, updated_at = now() where id = final_id;
  else
    update public.playoff_games set team_b = win_name, school_b = win_school, updated_at = now() where id = final_id;
  end if;
  return new;
end $$;

create trigger playoff_games_advance after insert or update of score_a, score_b, status on public.playoff_games
for each row execute function public.advance_winner();
