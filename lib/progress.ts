import 'server-only'
import { db, type Tx } from './db'
import { getAttractions, getSettings, questionsShown, visibleAssessments, visibleStories } from './content'
import { maxScore, outcomeFor, scoreResponse, type Question } from './questions'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const isUuid = (v: unknown): v is string => typeof v === 'string' && UUID.test(v)

/** Gives coins, the level star and badges. Safe to call again: each reward exists once. */
async function reward(tx: Tx, studentId: string, passageId: string, percent: number) {
  const s = await getSettings(tx)
  if (percent < s.pass_percent) return
  await tx`insert into coin_ledger (student_id, passage_id, reason, coins)
           values (${studentId}, ${passageId}, 'level_cleared', ${s.coins_per_level}) on conflict do nothing`
  if (percent === 100 && s.perfect_bonus > 0)
    await tx`insert into coin_ledger (student_id, passage_id, reason, coins)
             values (${studentId}, ${passageId}, 'perfect_score', ${s.perfect_bonus}) on conflict do nothing`

  const stories = await visibleStories(tx, studentId)
  if (!stories.length) return
  await tx`
    insert into student_badges (student_id, badge)
    select ${studentId}::uuid, p.attraction_key from passages p
    left join coin_ledger c on c.passage_id = p.id and c.student_id = ${studentId} and c.reason = 'level_cleared'
    where p.story_id in ${tx(stories.map((x) => x.id))}
    group by p.attraction_key having count(*) = count(c.passage_id)
    on conflict do nothing`
  await tx`
    insert into student_badges (student_id, badge)
    select ${studentId}::uuid, 'literature-champion'
    where (select count(*) from student_badges b join attractions a on a.key = b.badge
           where b.student_id = ${studentId}) = (select count(*) from attractions)
    on conflict do nothing`
}

/** Totals an attempt, closes it when nothing is left to read, and pays any reward. */
async function settle(tx: Tx, attemptId: string) {
  const [a] = await tx`
    update attempts t set
      score = x.score, status = case when x.waiting > 0 then 'pending_review' else 'graded' end,
      percent = case when x.waiting > 0 then null else round(100 * x.score / nullif(t.max_score, 0), 2) end,
      updated_at = clock_timestamp()
    from (select coalesce(sum(score), 0) as score, count(*) filter (where score is null) as waiting
          from attempt_answers where attempt_id = ${attemptId}) x
    where t.id = ${attemptId}
    returning t.student_id, t.passage_id, t.percent`
  if (a.passage_id && a.percent !== null) await reward(tx, a.student_id, a.passage_id, a.percent)
}

export async function gradeEssay(teacherId: string, attemptId: string, questionId: string, score: number, feedback: string) {
  return db().begin(async (tx) => {
    // Lock the attempt so two essays graded at once cannot both miss the other's score.
    await tx`select 1 from attempts where id = ${attemptId} for update`
    const changed = await tx`
      update attempt_answers set score = ${score}, feedback = ${feedback || null}, graded_by = ${teacherId}, graded_at = now()
      where attempt_id = ${attemptId} and question_id = ${questionId} and type = 'essay'
        and ${score}::numeric between 0 and max_score
      returning 1`
    if (!changed.length) return false
    await settle(tx, attemptId)
    return true
  })
}

type AttemptInput = {
  id?: unknown; passage_id?: unknown; assessment_id?: unknown; version?: unknown; completed_at?: unknown; answers?: unknown
}
type Saved = { id: unknown; result: 'accepted' | 'duplicate' | 'already_taken' | 'rejected'; code?: string; reason?: string }

/** Scores and stores one attempt made on the phone. Sending it twice changes nothing. */
export async function saveAttempt(studentId: string, input: AttemptInput): Promise<Saved> {
  const reject = (code: string, reason: string): Saved => ({ id: input?.id ?? null, result: 'rejected', code, reason })
  const once: Saved = { id: input?.id ?? null, result: 'already_taken', code: 'already_taken', reason: 'This test can be taken once.' }
  if (!input || !isUuid(input.id)) return reject('bad_id', 'id must be a UUID made on the phone.')
  const id = input.id.toLowerCase()
  const sql = db()

  const [existing] = await sql`select student_id from attempts where id = ${id}`
  if (existing) return existing.student_id === studentId ? { id, result: 'duplicate' } : reject('id_in_use', 'That id is already in use.')

  const answers = (input.answers && typeof input.answers === 'object' && !Array.isArray(input.answers)
    ? input.answers : null) as Record<string, unknown> | null
  if (!answers) return reject('bad_answers', 'answers must be an object of question id to response.')
  if (JSON.stringify(answers).length > 200_000) return reject('too_long', 'The answers are too long.')
  const version = Number.isInteger(input.version) && Math.abs(input.version as number) < 2 ** 31 ? (input.version as number) : 0

  let passageId: string | null = null, assessmentId: string | null = null
  let shown: { version: number; questions: Question[] } | null = null
  if (isUuid(input.assessment_id)) {
    assessmentId = input.assessment_id
    const [found] = await sql`select 1 from assessments where id = ${assessmentId}`
    if (!found) return reject('test_removed', 'This test no longer exists.')
    const [taken] = await sql`select 1 from attempts where assessment_id = ${assessmentId} and student_id = ${studentId}`
    if (taken) return { ...once, id }
    shown = await questionsShown({ assessmentId }, version)
  } else if (isUuid(input.passage_id)) {
    passageId = input.passage_id
    const [p] = await sql`select story_id from passages where id = ${passageId}`
    if (!p) return reject('level_removed', 'This level no longer exists.')
    shown = await questionsShown({ storyId: p.story_id, passageId }, version)
  } else return reject('no_target', 'Send a passage_id or an assessment_id.')
  if (!shown?.questions.length) return reject('not_published', 'This activity is not published.')

  const at = new Date(typeof input.completed_at === 'string' ? input.completed_at : NaN)
  const completedAt = Number.isNaN(at.getTime()) || at.getTime() > Date.now() || at.getFullYear() < 2020 ? new Date() : at

  const { questions, version: shownVersion } = shown
  const rows = questions.map((q, position) => {
    const response = Object.hasOwn(answers, q.id) ? answers[q.id] : null
    return {
      attempt_id: id, question_id: q.id, position, type: q.type, prompt: q.prompt,
      response: sql.json((response ?? null) as never), score: scoreResponse(q, response), max_score: maxScore(q),
    }
  })
  return sql.begin(async (tx): Promise<Saved> => {
    const inserted = await tx`
      insert into attempts (id, student_id, passage_id, assessment_id, content_version, status, max_score, completed_at)
      values (${id}, ${studentId}, ${passageId}, ${assessmentId}, ${shownVersion}, 'pending_review',
              ${rows.reduce((n, r) => n + r.max_score, 0)}, ${completedAt})
      on conflict do nothing returning 1`
    if (!inserted.length) return assessmentId ? { ...once, id } : { id, result: 'duplicate' }
    await tx`insert into attempt_answers ${tx(rows)}`
    await settle(tx, id)
    return { id, result: 'accepted' }
  })
}

/** Results to show on the phone, including essays scored since `since`. */
export async function attemptResults(studentId: string, where: { ids: string[]; since: Date | null }) {
  const sql = db()
  const settings = await getSettings()
  const rows = await sql`
    select a.id, a.passage_id, a.assessment_id, a.status, a.score, a.max_score, a.percent, a.completed_at,
      (select jsonb_agg(jsonb_build_object('question_id', q.question_id, 'score', q.score, 'max_score', q.max_score,
         'feedback', q.feedback) order by q.position) from attempt_answers q where q.attempt_id = a.id) as answers
    from attempts a
    where a.student_id = ${studentId}
      and (a.id = any(${where.ids}::uuid[]) or a.updated_at > ${where.since ?? new Date(0)})
    order by a.completed_at`
  return rows.map((r) => ({ ...r, outcome: r.assessment_id ? null : outcomeFor(r.percent, settings) }))
}

export const absolute = (url: string | null, origin: string) => (url?.startsWith('/') ? origin + url : url)

export async function studentProfile(studentId: string, origin: string) {
  const sql = db()
  const [p] = await sql`select * from student_profiles where id = ${studentId}`
  if (!p) return null
  const [at] = await sql`select * from student_progress where student_id = ${studentId}`
  const badges = await sql`
    select b.badge as key, coalesce(a.badge_name, 'Literature Champion') as name, b.earned_at
    from student_badges b left join attractions a on a.key = b.badge where b.student_id = ${studentId} order by b.earned_at`
  return {
    id: p.id, school_id: p.school_id, full_name: p.full_name, avatar_url: absolute(p.avatar_url, origin),
    grade: p.grade, grade_level_id: p.grade_level_id, section: p.section, section_id: p.section_id,
    coins: p.coins, stars: p.stars,
    progress: {
      current_level: (at?.current_level ?? null) as number | null, levels_total: (at?.levels_total ?? 0) as number,
      levels_completed: (at?.levels_completed ?? 0) as number, current_story_id: (at?.current_story_id ?? null) as string | null,
      current_story: (at?.current_story ?? null) as string | null, percent: (at?.percent ?? 0) as number,
    },
    rank: {
      number: p.rank_number, title: p.rank_title, motto: p.rank_motto,
      badge_url: absolute(p.rank_image_url ?? `/ranks/${p.rank_number}.svg`, origin),
      book_number: p.rank_book, book_url: p.rank_book ? absolute('/ranks/book.svg', origin) : null,
      next_rank_stars: p.next_rank_stars,
    },
    badges: badges.map((b) => ({ ...b, image_url: absolute(`/badges/${b.key}.svg`, origin) })),
  }
}

/** Every attraction and level with its lock state, worked out from what has been cleared. */
export async function studentProgress(studentId: string, origin: string) {
  const sql = db()
  const [attractions, stories, results, badges, [{ stars }]] = await Promise.all([
    getAttractions(),
    visibleStories(sql, studentId),
    sql`select * from level_results where student_id = ${studentId}`,
    sql`select badge from student_badges where student_id = ${studentId}`,
    sql`select count(*)::int as stars from coin_ledger where student_id = ${studentId} and reason = 'level_cleared'`,
  ])
  const passages = stories.length
    ? await sql`select id, story_id, attraction_key, difficulty from passages where story_id in ${sql(stories.map((s) => s.id))}`
    : []
  return attractions.map((a) => {
    const open = stars >= a.unlock_stars
    let previousPassed = true
    const levels = stories.flatMap((s, i) => {
      const p = passages.find((x) => x.story_id === s.id && x.attraction_key === a.key)
      if (!p) return []
      const r = results.find((x) => x.passage_id === p.id)
      const level = {
        level: i + 1, story_id: s.id as string, story_title: s.title as string, passage_id: p.id as string,
        image_url: absolute(s.cover_url, origin), difficulty: p.difficulty as string, passed: !!r?.passed,
        unlocked: open && (previousPassed || !!r?.passed),
        best_percent: (r?.best_percent ?? null) as number | null,
        attempts: (r?.attempts ?? 0) as number, pending_review: (r?.pending ?? 0) > 0,
      }
      previousPassed = level.passed
      return [level]
    })
    return {
      key: a.key, name: a.name, unlocked: open, unlock_stars: a.unlock_stars,
      levels_passed: levels.filter((l) => l.passed).length, levels_total: levels.length,
      badge_earned: badges.some((b) => b.badge === a.key), levels,
    }
  })
}

/** What the phone compares with its downloads: a new id or a higher version means download. */
export async function manifest(studentId: string, origin: string) {
  const sql = db()
  const [stories, assessments] = await Promise.all([visibleStories(sql, studentId), visibleAssessments(sql, studentId)])
  return { stories: stories.map(({ cover_url, ...s }, i) => ({ level: i + 1, ...s, image_url: absolute(cover_url, origin) })), assessments: [...assessments] }
}
