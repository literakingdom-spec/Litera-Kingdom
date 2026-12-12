import 'server-only'
import { db } from './db'
import { isUuid } from './progress'

/** Average of each student's best score, so retrying never drags an average down. */
export async function classReport(sectionId?: string) {
  const sql = db()
  const inSection = isUuid(sectionId) ? sql`and u.section_id = ${sectionId}` : sql``
  const [zones, tests, sections, questions, pairs] = await Promise.all([
    sql`select a.key, a.name, avg(l.best_percent)::numeric as average, count(distinct l.student_id)::int as students,
          count(*) filter (where l.passed)::int as passed, count(l.passage_id)::int as tried
        from attractions a left join (select l.* from level_results l join users u on u.id = l.student_id
          where l.best_percent is not null ${inSection}) l on l.attraction_key = a.key
        group by a.key order by a.number`,
    sql`select s.kind, avg(t.percent) as average, count(*)::int as taken from attempts t join assessments s on s.id = t.assessment_id
        join users u on u.id = t.student_id where t.percent is not null ${inSection} group by s.kind`,
    sql`select g.name || ', ' || s.name as name, count(distinct u.id)::int as students, avg(l.best_percent) as average
        from sections s join grade_levels g on g.id = s.grade_level_id join users u on u.section_id = s.id
        left join level_results l on l.student_id = u.id group by s.id, g.id order by g.position, s.name`,
    sql`select w.question_id, (array_agg(w.prompt order by t.completed_at desc))[1] as prompt,
          (array_agg(coalesce(z.name, x.title)))[1] as place,
          100 * sum(w.score) / sum(w.max_score) as average, count(*)::int as answered
        from attempt_answers w join attempts t on t.id = w.attempt_id join users u on u.id = t.student_id
        left join passages p on p.id = t.passage_id left join attractions z on z.key = p.attraction_key
        left join assessments x on x.id = t.assessment_id
        where w.score is not null ${inSection}
        group by w.question_id order by average, answered desc limit 8`,
    sql`select count(*)::int as students, avg(pre) as pre, avg(post) as post, count(*) filter (where post > pre)::int as improved from (
          select avg(t.percent) filter (where s.kind = 'pretest') as pre, avg(t.percent) filter (where s.kind = 'posttest') as post
          from attempts t join assessments s on s.id = t.assessment_id join users u on u.id = t.student_id
          where t.percent is not null ${inSection} group by t.student_id) x where pre is not null and post is not null`,
  ])
  return { zones, tests, sections, questions, both: pairs[0] }
}

/** What the Kingdom map charts. Days are counted in Philippine time. */
export async function kingdomReport() {
  const sql = db()
  const [zones, days, levels] = await Promise.all([
    sql`select a.name, avg(l.best_percent)::numeric as average, count(distinct l.student_id)::int as students
        from attractions a left join level_results l on l.attraction_key = a.key and l.best_percent is not null
        group by a.key order by a.number`,
    sql`select to_char(d, 'YYYY-MM-DD') as day, count(a.id)::int as finished, count(distinct a.student_id)::int as students
        from generate_series((now() at time zone 'Asia/Manila')::date - 13, (now() at time zone 'Asia/Manila')::date, interval '1 day') d
        left join attempts a on (a.completed_at at time zone 'Asia/Manila')::date = d::date
        group by d order by d`,
    sql`select n as level, count(g.student_id) filter (where g.levels_completed < g.levels_total)::int as students,
          (select count(*)::int from student_progress p join users u on u.id = p.student_id
           where u.is_active and p.levels_completed = p.levels_total) as finished
        from generate_series(1, (select coalesce(max(levels_total), 0) from student_progress)) n
        left join (select p.* from student_progress p join users u on u.id = p.student_id where u.is_active) g on g.current_level = n
        group by n order by n`,
  ])
  return { zones, days, levels }
}

const REPORTS = {
  students: (section: ReturnType<typeof only>) => db()`
    select u.school_id as "School ID", u.full_name as "Full name", u.grade as "Grade level", u.section as "Section",
      g.current_level as "Current level", g.levels_completed as "Levels completed", g.percent as "Progress (%)",
      u.rank_title as "Rank", u.rank_book as "Book number", u.stars as "Stars", u.coins as "Coins",
      (select count(*)::int from student_badges b where b.student_id = u.id) as "Badges",
      (select round(avg(best_percent), 1) from level_results l where l.student_id = u.id) as "Average best score (%)",
      t.pre as "Pretest (%)", t.post as "Posttest (%)", t.post - t.pre as "Gain"
    from student_profiles u left join student_progress g on g.student_id = u.id left join lateral (
      select round(avg(t.percent) filter (where s.kind = 'pretest'), 1) as pre, round(avg(t.percent) filter (where s.kind = 'posttest'), 1) as post
      from attempts t join assessments s on s.id = t.assessment_id where t.student_id = u.id) t on true
    where true ${section} order by u.grade, u.section, u.full_name`,
  activities: (section: ReturnType<typeof only>) => db()`
    select u.school_id as "School ID", u.full_name as "Full name", u.grade as "Grade level", u.section as "Section",
      s.title as "Story", z.name as "Attraction", a.score as "Score", a.max_score as "Out of", a.percent as "Percent",
      case a.status when 'graded' then 'Scored' else 'Waiting for teacher' end as "Status",
      to_char(a.completed_at at time zone 'Asia/Manila', 'YYYY-MM-DD HH24:MI') as "Completed"
    from attempts a join student_profiles u on u.id = a.student_id join passages p on p.id = a.passage_id
    join attractions z on z.key = p.attraction_key join stories s on s.id = p.story_id
    where true ${section} order by u.full_name, a.completed_at`,
  tests: (section: ReturnType<typeof only>) => db()`
    select u.school_id as "School ID", u.full_name as "Full name", u.grade as "Grade level", u.section as "Section",
      initcap(s.kind) as "Type", s.title as "Test", a.score as "Score", a.max_score as "Out of", a.percent as "Percent",
      to_char(a.completed_at at time zone 'Asia/Manila', 'YYYY-MM-DD HH24:MI') as "Completed"
    from attempts a join student_profiles u on u.id = a.student_id join assessments s on s.id = a.assessment_id
    where true ${section} order by s.kind desc, s.title, u.full_name`,
  questions: (section: ReturnType<typeof only>) => db()`
    select (array_agg(w.prompt order by a.completed_at desc))[1] as "Question", w.type as "Type",
      coalesce(max(s.title), max(t.title)) as "Story or test", max(z.name) as "Attraction", count(*)::int as "Times answered",
      round(100 * sum(w.score) / sum(w.max_score), 1) as "Average score (%)",
      round(100.0 * count(*) filter (where w.score = w.max_score) / count(*), 1) as "Full marks (%)"
    from attempt_answers w join attempts a on a.id = w.attempt_id join student_profiles u on u.id = a.student_id
    left join passages p on p.id = a.passage_id left join stories s on s.id = p.story_id
    left join attractions z on z.key = p.attraction_key left join assessments t on t.id = a.assessment_id
    where w.score is not null ${section} group by w.question_id, w.type order by 6`,
}
const only = (sectionId: string | null) => (isUuid(sectionId) ? db()`and u.section_id = ${sectionId}` : db()``)

/** Excel runs cells that start like a formula, so student-written text is made plain. */
const cell = (v: unknown) => {
  let s = v === null || v === undefined ? '' : String(v)
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
}

export async function reportCsv(name: string, sectionId: string | null): Promise<string | null> {
  if (!Object.hasOwn(REPORTS, name)) return null
  const rows = await REPORTS[name as keyof typeof REPORTS](only(sectionId))
  const headers = rows.columns.map((c) => c.name)
  const lines = [headers, ...rows.map((r) => headers.map((h) => r[h]))]
  return '﻿' + lines.map((l) => l.map(cell).join(',')).join('\r\n') + '\r\n' // BOM: Excel reads ñ correctly
}
