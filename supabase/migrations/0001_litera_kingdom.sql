-- Litera Kingdom: full schema.
-- Run once in Supabase: SQL Editor > New query > paste this file > Run.
--
-- Every table has row level security on and no policies, so Supabase's public
-- (anon / authenticated) keys can read nothing. Only this website's server,
-- which connects with DATABASE_URL, can reach the data.

-- ───────────── School structure ─────────────

create table grade_levels (
  id         uuid primary key default gen_random_uuid(),
  category   text not null check (category in ('elementary', 'secondary', 'tertiary')),
  name       text not null unique,
  position   int  not null default 0
);

create table sections (
  id             uuid primary key default gen_random_uuid(),
  grade_level_id uuid not null references grade_levels (id) on delete restrict,
  name           text not null,
  created_at     timestamptz not null default now()
);
create unique index sections_name_per_grade on sections (grade_level_id, lower(name));

-- ───────────── People ─────────────

-- school_id is the username for students and teachers alike.
create table users (
  id            uuid primary key default gen_random_uuid(),
  role          text not null check (role in ('teacher', 'student')),
  school_id     text not null,
  full_name     text not null,
  password_hash text not null,
  section_id    uuid references sections (id) on delete restrict,
  avatar_url    text,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  last_seen_at  timestamptz,
  constraint students_have_a_section check (role = 'teacher' or section_id is not null)
);
create unique index users_school_id on users (lower(school_id));
create index users_section on users (section_id);

-- Only a SHA-256 of each token is stored; a leaked table cannot be used to sign in.
create table sessions (
  token_hash text primary key,
  user_id    uuid not null references users (id) on delete cascade,
  kind       text not null check (kind in ('web', 'mobile')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index sessions_user on sessions (user_id);

-- Counts recent attempts so passwords and the setup code cannot be guessed at speed.
create table throttle_events (
  key text not null,
  at  timestamptz not null default now()
);
create index throttle_events_key on throttle_events (key, at);

-- ───────────── Game configuration ─────────────

create table game_settings (
  id              boolean primary key default true check (id),
  pass_percent    int not null default 80 check (pass_percent between 1 and 100),
  retry_percent   int not null default 60 check (retry_percent between 0 and 99),
  coins_per_level int not null default 10 check (coins_per_level >= 0),
  perfect_bonus   int not null default 0  check (perfect_bonus >= 0),
  check (retry_percent < pass_percent)
);
insert into game_settings default values;

create table attractions (
  key          text primary key,
  number       int  not null unique,
  name         text not null,
  subtitle     text not null,
  focus        text not null,
  patron       text not null,
  instructions text not null,
  image_url    text,
  -- Level stars a student needs before this attraction opens on the map.
  unlock_stars int  not null default 0 check (unlock_stars >= 0),
  -- True where essays are used (attractions 1 and 5).
  essays       boolean not null default false,
  badge_name   text not null
);

insert into attractions (key, number, name, subtitle, focus, patron, instructions, unlock_stars, essays, badge_name) values
('story-castle', 1, 'Story Castle', 'The World of Stories', 'Literary comprehension', 'Athena',
 'Read the passage, find its main idea and theme, then answer in your own words. Your teacher will read and score your essays.', 0, true, 'Owl of Athena'),
('plot-twist-coaster', 2, 'Plot Twist Roller Coaster', 'The Ride of Events', 'Elements of a story', 'Hermes',
 'Follow the track from exposition to resolution. Put the events in order and name each part of the plot.', 0, false, 'Winged Sandals'),
('mystery-manor', 3, 'Mystery Manor', 'The House of Riddles', 'Character and setting analysis', 'The Sphinx',
 'Study the characters, the place and the clues. Every answer is hidden in the text.', 1, false, 'Riddle of the Sphinx'),
('poetry-carousel', 4, 'Poetry Carousel', 'The Turning Verses', 'Poetry and figurative language', 'Apollo',
 'Listen for rhyme and rhythm. Spot the simile, metaphor and personification in each verse.', 2, false, 'Lyre of Apollo'),
('treasure-island', 5, 'Treasure Island', 'The Hoard of Words', 'Vocabulary and context clues', 'Poseidon',
 'Use the words around an unfamiliar word to work out its meaning, then use it in your own writing.', 3, true, 'Trident of Poseidon'),
('drama-theater', 6, 'Drama Theater', 'The Stage of Dionysus', 'Drama and literary interpretation', 'Dionysus',
 'Read the scene aloud. Tell dialogue from stage directions, and find the conflict that drives each character.', 3, false, 'Mask of Dionysus');

-- ───────────── Content ─────────────

-- A story is a downloadable package holding six passages, one per attraction.
-- Story order is level order: the first story is Level 1 of every attraction.
create table stories (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  author         text not null default '',
  summary        text not null default '',
  cover_url      text,
  grade_level_id uuid references grade_levels (id) on delete set null, -- null: every grade
  position       int  not null,
  status         text not null default 'draft' check (status in ('draft', 'published')),
  version        int  not null default 1,
  published_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table passages (
  id             uuid primary key default gen_random_uuid(),
  story_id       uuid not null references stories (id) on delete cascade,
  attraction_key text not null references attractions (key),
  title          text not null default '',
  body           text not null default '',
  image_url      text,
  difficulty     text not null default 'easy' check (difficulty in ('easy', 'medium', 'hard')),
  unique (story_id, attraction_key)
);

create table assessments (
  id             uuid primary key default gen_random_uuid(),
  kind           text not null check (kind in ('pretest', 'posttest')),
  title          text not null,
  instructions   text not null default '',
  passage        text not null default '',
  grade_level_id uuid references grade_levels (id) on delete set null,
  status         text not null default 'draft' check (status in ('draft', 'published')),
  version        int  not null default 1,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- The shape of `data` for each type is defined in lib/questions.ts.
create table questions (
  id            uuid primary key default gen_random_uuid(),
  passage_id    uuid references passages (id) on delete cascade,
  assessment_id uuid references assessments (id) on delete cascade,
  type          text not null check (type in
                  ('multiple_choice', 'true_false', 'enumeration', 'matching', 'sequencing', 'essay')),
  prompt        text not null,
  image_url     text,
  data          jsonb not null,
  points        int  not null default 1 check (points between 1 and 100),
  explanation   text not null default '',
  hint          text not null default '',
  position      int  not null default 0,
  check (num_nonnulls(passage_id, assessment_id) = 1)
);
create index questions_passage on questions (passage_id, position);
create index questions_assessment on questions (assessment_id, position);

-- Exactly what a phone downloaded, per version. An attempt made offline is
-- scored against the version the student saw, even if the teacher edited it since.
create table content_snapshots (
  content_id uuid not null,
  version    int  not null,
  data       jsonb not null,
  created_at timestamptz not null default now(),
  primary key (content_id, version)
);

-- Any content edit raises the version, which is how phones learn to download again.
create function bump_story() returns trigger language plpgsql set search_path = public as $$
begin
  if new is distinct from old and new.version = old.version then
    new.version := old.version + 1;
    new.updated_at := now();
  end if;
  return new;
end $$;
create trigger stories_bump before update on stories for each row execute function bump_story();
create trigger assessments_bump before update on assessments for each row execute function bump_story();

create function bump_from_passage() returns trigger language plpgsql set search_path = public as $$
begin
  update stories set version = version + 1, updated_at = now() where id = new.story_id;
  return new;
end $$;
create trigger passages_bump after update on passages
  for each row when (old is distinct from new) execute function bump_from_passage();

create function bump_from_question() returns trigger language plpgsql set search_path = public as $$
declare q questions;
begin
  if tg_op = 'DELETE' then q := old; else q := new; end if;
  update stories set version = version + 1, updated_at = now()
    where id = (select story_id from passages where id = q.passage_id);
  update assessments set version = version + 1, updated_at = now() where id = q.assessment_id;
  return null;
end $$;
create trigger questions_bump after insert or update or delete on questions
  for each row execute function bump_from_question();

-- ───────────── Student work ─────────────

-- The phone generates the id, so sending the same attempt twice is harmless.
create table attempts (
  id              uuid primary key,
  student_id      uuid not null references users (id) on delete cascade,
  passage_id      uuid references passages (id) on delete cascade,
  assessment_id   uuid references assessments (id) on delete cascade,
  content_version int  not null,
  status          text not null check (status in ('pending_review', 'graded')),
  score           numeric(8,2) not null default 0,
  max_score       numeric(8,2) not null,
  percent         numeric(5,2), -- null until every essay has been scored
  completed_at    timestamptz not null,
  synced_at       timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (num_nonnulls(passage_id, assessment_id) = 1)
);
create index attempts_student on attempts (student_id, updated_at);
create index attempts_passage on attempts (passage_id);
create index attempts_pending on attempts (completed_at) where status = 'pending_review';
-- A pretest or posttest can be taken once.
create unique index attempts_one_per_assessment on attempts (student_id, assessment_id)
  where assessment_id is not null;

create table attempt_answers (
  attempt_id  uuid not null references attempts (id) on delete cascade,
  question_id uuid not null, -- no foreign key: results outlive edited questions
  position    int  not null,
  type        text not null,
  prompt      text not null,
  response    jsonb,
  score       numeric(8,2), -- null: essay waiting for the teacher
  max_score   numeric(8,2) not null,
  feedback    text,
  graded_by   uuid references users (id) on delete set null,
  graded_at   timestamptz,
  primary key (attempt_id, question_id)
);
create index attempt_answers_question on attempt_answers (question_id);

-- One row per reward. The unique key means a level can only ever pay out once.
create table coin_ledger (
  student_id uuid not null references users (id) on delete cascade,
  passage_id uuid not null,
  reason     text not null check (reason in ('level_cleared', 'perfect_score')),
  coins      int  not null,
  earned_at  timestamptz not null default now(),
  primary key (student_id, passage_id, reason)
);

-- badge: an attraction key, or 'literature-champion'.
create table student_badges (
  student_id uuid not null references users (id) on delete cascade,
  badge      text not null,
  earned_at  timestamptz not null default now(),
  primary key (student_id, badge)
);

create view level_results with (security_invoker = true) as
select a.student_id, a.passage_id, p.story_id, p.attraction_key,
       count(*)::int                                          as attempts,
       max(a.percent)                                         as best_percent,
       count(*) filter (where a.status = 'pending_review')::int as pending,
       coalesce(max(a.percent) >= (select pass_percent from game_settings), false)
         or exists (select 1 from coin_ledger c
                    where c.student_id = a.student_id and c.passage_id = a.passage_id
                      and c.reason = 'level_cleared')          as passed,
       max(a.completed_at)                                    as last_attempt_at
from attempts a join passages p on p.id = a.passage_id
group by a.student_id, a.passage_id, p.story_id, p.attraction_key;

-- ───────────── Ranks (the title badge on a student's profile) ─────────────

-- A student's rank is the highest row whose min_stars they have reached.
-- The last rank never ends: it shows a book with a number, starting at 1 and
-- going up by one for every `stars_per_book` stars earned beyond it.
create table ranks (
  number    int  primary key check (number > 0),
  title     text not null,
  motto     text not null,
  min_stars int  not null unique check (min_stars >= 0),
  image_url text
);
alter table game_settings add column stars_per_book int not null default 3 check (stars_per_book > 0);

insert into ranks (number, title, motto, min_stars) values
( 1, 'Mortal Reader',      'Every legend opens a first page.',            0),
( 2, 'Scroll Bearer',      'Trusted to carry the old stories.',           1),
( 3, 'Apprentice Scribe',  'Sets down each word with care.',              3),
( 4, 'Keeper of the Lamp', 'Reads long after the temple sleeps.',         6),
( 5, 'Wandering Rhapsode', 'Carries epics from city to city.',           10),
( 6, 'Lyric Poet',         'Makes the lyre speak.',                      15),
( 7, 'Voice of Delphi',    'Finds the meaning beneath the riddle.',      21),
( 8, 'Argonaut of Tales',  'Sails wherever the story leads.',            28),
( 9, 'Master Tragedian',   'Knows why every hero falls.',                36),
(10, 'Epic Hero',          'Has stood inside the story and returned.',   45),
(11, 'Chosen of the Muses','Nine sisters know this name.',               55),
(12, 'Homeric Legend',     'A story that is never finished.',            66);

-- Everything a profile shows, always computed from what was really earned.
create view student_profiles with (security_invoker = true) as
select u.id, u.school_id, u.full_name, u.avatar_url, u.is_active, u.created_at, u.last_seen_at,
       u.section_id, s.name as section, g.id as grade_level_id, g.name as grade, g.category as grade_category,
       e.stars, e.coins,
       r.number as rank_number, r.title as rank_title, r.motto as rank_motto, r.image_url as rank_image_url,
       case when r.number = (select max(number) from ranks)
            then 1 + (e.stars - r.min_stars) / (select stars_per_book from game_settings) end as rank_book,
       (select min(min_stars) from ranks n where n.min_stars > e.stars) as next_rank_stars
from users u
join sections s on s.id = u.section_id
join grade_levels g on g.id = s.grade_level_id
cross join lateral (
  select count(*) filter (where reason = 'level_cleared')::int as stars, coalesce(sum(coins), 0)::int as coins
  from coin_ledger c where c.student_id = u.id) e
left join lateral (select * from ranks where min_stars <= e.stars order by min_stars desc limit 1) r on true
where u.role = 'student';

-- ───────────── Starting grade levels (editable in the dashboard) ─────────────

insert into grade_levels (category, name, position) values
('elementary','Grade 1',1),('elementary','Grade 2',2),('elementary','Grade 3',3),
('elementary','Grade 4',4),('elementary','Grade 5',5),('elementary','Grade 6',6),
('secondary','Grade 7',7),('secondary','Grade 8',8),('secondary','Grade 9',9),
('secondary','Grade 10',10),('secondary','Grade 11',11),('secondary','Grade 12',12),
('tertiary','1st Year College',13),('tertiary','2nd Year College',14),
('tertiary','3rd Year College',15),('tertiary','4th Year College',16);

-- ───────────── Lock out Supabase's public API roles ─────────────

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' and tablename in
    ('grade_levels','sections','users','sessions','throttle_events','game_settings','attractions',
     'stories','passages','assessments','questions','content_snapshots','attempts',
     'attempt_answers','coin_ledger','student_badges','ranks')
  loop
    execute format('alter table public.%I enable row level security', t);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on public.%I from anon, authenticated', t);
    end if;
  end loop;
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on public.level_results, public.student_profiles from anon, authenticated';
  end if;
end $$;
