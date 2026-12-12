-- Student progress by level. Run after 0001. Adds two views and changes no data.
--
-- A level is a story. It is complete when all six of its attractions are passed.
-- Both views are worked out from the rewards already earned, so they are never out of date.

-- One row per student per level.
create or replace view student_levels with (security_invoker = true) as
select u.id as student_id, st.id as story_id, st.title, st.cover_url,
       (row_number() over (partition by u.id order by st.position, st.created_at))::int as level,
       p.total, p.cleared, p.total > 0 and p.cleared = p.total as completed
from users u
join sections s on s.id = u.section_id
join stories st on st.status = 'published' and (st.grade_level_id is null or st.grade_level_id = s.grade_level_id)
cross join lateral (
  select count(*)::int as total, count(c.passage_id)::int as cleared
  from passages x
  left join coin_ledger c on c.passage_id = x.id and c.student_id = u.id and c.reason = 'level_cleared'
  where x.story_id = st.id) p
where u.role = 'student';

-- One row per student. current_level is the first level not yet complete,
-- or the last level once every one is.
create or replace view student_progress with (security_invoker = true) as
select t.*, l.story_id as current_story_id, l.title as current_story,
       l.cleared as current_cleared, l.total as current_total
from (
  select student_id, count(*)::int as levels_total, (count(*) filter (where completed))::int as levels_completed,
         coalesce(min(level) filter (where not completed), max(level)) as current_level,
         sum(cleared)::int as activities_cleared, sum(total)::int as activities_total,
         round(100.0 * sum(cleared) / nullif(sum(total), 0))::int as percent
  from student_levels group by student_id) t
join student_levels l on l.student_id = t.student_id and l.level = t.current_level;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on public.student_levels, public.student_progress from anon, authenticated';
  end if;
end $$;
