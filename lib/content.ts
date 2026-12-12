import 'server-only'
import type postgres from 'postgres'
import { db, type Tx } from './db'
import { forPhone, type Question } from './questions'
import { paragraphs } from './text'

export interface Attraction {
  key: string; number: number; name: string; subtitle: string; focus: string; patron: string
  instructions: string; image_url: string | null; unlock_stars: number; essays: boolean; badge_name: string
}
export interface Settings {
  pass_percent: number; retry_percent: number; coins_per_level: number; perfect_bonus: number; stars_per_book: number
}
interface StorySnapshot {
  kind: 'story'; id: string; version: number; title: string; author: string; summary: string; cover_url: string | null
  full_text?: string // sent to phones but left out of saved snapshots, which exist only for scoring
  passages: {
    id: string; attraction_key: string; title: string; body: string; image_url: string | null
    difficulty: string; questions: Question[]
  }[]
}
interface AssessmentSnapshot {
  kind: 'assessment'; id: string; version: number; type: 'pretest' | 'posttest'; title: string
  instructions: string; passage: string; questions: Question[]
}

export const getAttractions = (sql: Tx = db()) => sql<Attraction[]>`select * from attractions order by number`
export async function getSettings(sql: Tx = db()): Promise<Settings> {
  const [row] = await sql<Settings[]>`
    select pass_percent, retry_percent, coins_per_level, perfect_bonus, stars_per_book from game_settings`
  return row
}

/** Published stories a student can see, in level order. */
export const visibleStories = (sql: Tx, studentId: string) => sql`
  select st.id, st.title, st.author, st.summary, st.cover_url, st.version, st.updated_at
  from stories st
  where st.status = 'published' and (st.grade_level_id is null or st.grade_level_id =
    (select s.grade_level_id from users u join sections s on s.id = u.section_id where u.id = ${studentId}))
  order by st.position, st.created_at`

export const visibleAssessments = (sql: Tx, studentId: string) => sql`
  select a.id, a.kind, a.title, a.version, a.updated_at,
    (select jsonb_build_object('status', t.status, 'percent', t.percent)
       from attempts t where t.assessment_id = a.id and t.student_id = ${studentId}) as result
  from assessments a
  where a.status = 'published' and (a.grade_level_id is null or a.grade_level_id =
    (select s.grade_level_id from users u join sections s on s.id = u.section_id where u.id = ${studentId}))
  order by a.kind desc, a.created_at` // pretest before posttest

const questionColumns = (sql: Tx) =>
  sql`q.id, q.type, q.prompt, q.image_url, q.data, q.points, q.explanation, q.hint, q.position`

async function keepSnapshot<T extends StorySnapshot | AssessmentSnapshot>(tx: Tx, snap: T): Promise<T> {
  await tx`insert into content_snapshots (content_id, version, data)
           values (${snap.id}, ${snap.version}, ${tx.json(snap as unknown as postgres.JSONValue)})
           on conflict do nothing`
  return snap
}

// "repeatable read" keeps the version number and the questions from the same moment.
const consistently = <T>(fn: (tx: Tx) => Promise<T>) => db().begin('isolation level repeatable read', fn) as Promise<T>

export const storySnapshot = (storyId: string) => consistently<StorySnapshot | null>(async (tx) => {
  const [s] = await tx`select id, version, title, author, summary, cover_url, full_text from stories
                       where id = ${storyId} and status = 'published'`
  if (!s) return null
  const passages = await tx`
    select p.id, p.attraction_key, p.title, p.body, p.image_url, p.difficulty
    from passages p join attractions a on a.key = p.attraction_key where p.story_id = ${storyId} order by a.number`
  const questions = await tx`select q.passage_id, ${questionColumns(tx)} from questions q
    join passages p on p.id = q.passage_id where p.story_id = ${storyId} order by q.position, q.id`
  const { full_text, ...story } = s
  const snap = await keepSnapshot(tx, {
    kind: 'story', ...story,
    passages: passages.map((p) => ({
      ...p, questions: questions.filter((q) => q.passage_id === p.id).map(({ passage_id: _, ...q }) => q),
    })),
  } as unknown as StorySnapshot)
  return { ...snap, full_text }
})

export const assessmentSnapshot = (id: string) => consistently<AssessmentSnapshot | null>(async (tx) => {
  const [a] = await tx`select id, version, kind as type, title, instructions, passage from assessments
                       where id = ${id} and status = 'published'`
  if (!a) return null
  const questions = await tx`select ${questionColumns(tx)} from questions q
                             where q.assessment_id = ${id} order by q.position, q.id`
  return keepSnapshot(tx, { kind: 'assessment', ...a, questions: [...questions] } as unknown as AssessmentSnapshot)
})

async function savedSnapshot(contentId: string, version: number) {
  const [row] = await db()`select data from content_snapshots where content_id = ${contentId} and version = ${version}`
  return row?.data ?? null
}

/** The questions a student was shown: the version they downloaded, or today's if that is unknown. */
export async function questionsShown(target: { storyId: string; passageId: string } | { assessmentId: string }, version: number) {
  if ('assessmentId' in target) {
    const snap = ((await savedSnapshot(target.assessmentId, version))
      ?? (await assessmentSnapshot(target.assessmentId))) as AssessmentSnapshot | null
    return snap && { version: snap.version, questions: snap.questions }
  }
  const pick = (snap: StorySnapshot | null) => {
    const passage = snap?.passages.find((p) => p.id === target.passageId)
    return passage && snap ? { version: snap.version, questions: passage.questions } : null
  }
  return pick(await savedSnapshot(target.storyId, version)) ?? pick(await storySnapshot(target.storyId))
}

export function storyForPhone(snap: StorySnapshot, origin: string) {
  const { kind: _, passages, cover_url, full_text, ...story } = snap
  const full = (url: string | null) => (url?.startsWith('/') ? origin + url : url)
  const images = [cover_url, ...passages.flatMap((p) => [p.image_url, ...p.questions.map((q) => q.image_url)])]
  return {
    ...story,
    image_url: full(cover_url), // the picture for this level
    full_story: paragraphs(full_text ?? ''), // one entry per paragraph; empty until the teacher adds it
    image_urls: [...new Set(images.filter(Boolean).map(full))], // everything to save for offline use
    passages: passages.map((p) => ({ ...p, questions: p.questions.map((q) => forPhone(q, true)) })),
  }
}

export function assessmentForPhone(snap: AssessmentSnapshot) {
  const { kind: _, type, questions, ...rest } = snap
  return { ...rest, kind: type, questions: questions.map((q) => forPhone(q, false)) }
}

/** Why a story cannot be published yet. Empty means it is ready. */
export async function storyGaps(sql: Tx, storyId: string): Promise<string[]> {
  const rows = await sql`
    select a.name, coalesce(p.body, '') = '' as no_body,
      not exists (select 1 from questions q where q.passage_id = p.id) as no_questions
    from attractions a left join passages p on p.attraction_key = a.key and p.story_id = ${storyId}
    order by a.number`
  return rows.flatMap((r) => [
    ...(r.no_body ? [`${r.name} has no reading passage`] : []),
    ...(r.no_questions ? [`${r.name} has no questions`] : []),
  ])
}
