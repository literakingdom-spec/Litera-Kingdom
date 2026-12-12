'use server'

import { timingSafeEqual } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { checkLogin, hashPassword, passwordProblem, requireTeacher, schoolIdProblem, signInToWeb, signOutOfWeb, throttled } from '@/lib/auth'
import { isOurImage, signUpload } from '@/lib/cloudinary'
import { storyGaps } from '@/lib/content'
import { db } from '@/lib/db'
import { gradeEssay, isUuid } from '@/lib/progress'
import { parseData, QUESTION_TYPES, type QuestionType } from '@/lib/questions'
import { loadSeed } from '@/lib/seed/load'
import { MAX_PASSAGE, MAX_STORY } from '@/lib/text'
import { nameProblem, registerStudent } from '@/lib/students'

export type Result = { ok: true; id?: string } | { ok: false; error: string }
const fail = (error: string): Result => ({ ok: false, error })
const done = (id?: string): Result => { revalidatePath('/', 'layout'); return { ok: true, id } }
const GONE = fail('That item no longer exists. Refresh the page.')

const str = (v: unknown, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const int = (v: unknown, min: number, max: number) => {
  const n = Number(v)
  return Number.isInteger(n) && n >= min && n <= max ? n : null
}
const idOrNull = (v: unknown) => (isUuid(v) ? v : null)
/** An image is either blank, one of ours (Cloudinary or public/levels), or any https address pasted in. */
const image = (v: unknown) => {
  const url = str(v, 1000)
  if (!url) return null
  return isOurImage(url) || /^\/levels\/[a-z-]+\.svg$/.test(url) || /^https:\/\/[^\s"'<>]+$/.test(url) ? url : undefined
}
const BAD_IMAGE = fail('The image address must start with https://')

// ───────────── Accounts ─────────────

export async function login(_: Result | null, form: FormData): Promise<Result> {
  const result = await checkLogin(form.get('school_id'), form.get('password'))
  if (!result.ok) return fail(result.error)
  if (result.user.role !== 'teacher') return fail('This page is for teachers. Students sign in on the Litera Kingdom app.')
  await signInToWeb(result.user.id)
  redirect('/')
}

export async function logout() {
  await signOutOfWeb()
  redirect('/login')
}

async function addTeacher(schoolId: string, name: string, password: unknown): Promise<Result> {
  const problem = schoolIdProblem(schoolId) ?? nameProblem(name) ?? passwordProblem(password)
  if (problem) return fail(problem)
  const [row] = await db()`
    insert into users (role, school_id, full_name, password_hash)
    values ('teacher', ${schoolId}, ${name}, ${await hashPassword(password as string)})
    on conflict do nothing returning id`
  return row ? { ok: true, id: row.id } : fail('That school ID is already in use.')
}

/** Creates the first teacher. Works only while there is none, and only with SETUP_CODE. */
export async function setup(_: Result | null, form: FormData): Promise<Result> {
  const expected = Buffer.from(process.env.SETUP_CODE ?? '')
  if (expected.length < 8) return fail('Set SETUP_CODE (8 characters or more) in the environment variables first.')
  if (await throttled('setup', 10, 15)) return fail('Too many tries. Wait 15 minutes.')
  const given = Buffer.from(str(form.get('code')))
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return fail('That setup code is not right.')
  const [exists] = await db()`select 1 from users where role = 'teacher' limit 1`
  if (exists) return fail('A teacher account already exists. Sign in instead.')
  const made = await addTeacher(str(form.get('school_id')), str(form.get('full_name')), form.get('password'))
  if (!made.ok) return made
  await signInToWeb(made.id!)
  redirect('/')
}

export async function register(_: Result | null, form: FormData): Promise<Result> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'
  if (await throttled(`register:${ip}`, 200, 60)) return fail('Too many registrations from here. Try again in an hour.')
  const result = await registerStudent(Object.fromEntries(form))
  return 'error' in result ? fail(result.error) : { ok: true }
}

export async function createTeacher(_: Result | null, form: FormData): Promise<Result> {
  await requireTeacher()
  const made = await addTeacher(str(form.get('school_id')), str(form.get('full_name')), form.get('password'))
  return made.ok ? done() : made
}

export async function removeTeacher(id: string): Promise<Result> {
  const me = await requireTeacher()
  if (id === me.id) return fail('You cannot remove your own account.')
  if (!isUuid(id)) return GONE
  await db()`delete from users where id = ${id} and role = 'teacher'`
  return done()
}

export async function changeMyPassword(_: Result | null, form: FormData): Promise<Result> {
  const me = await requireTeacher()
  const check = await checkLogin(me.school_id, form.get('current'))
  if (!check.ok) return fail(check.status === 401 ? 'Your current password is not right.' : check.error)
  const problem = passwordProblem(form.get('password'))
  if (problem) return fail(problem)
  const sql = db()
  await sql`update users set password_hash = ${await hashPassword(form.get('password') as string)} where id = ${me.id}`
  await sql`delete from sessions where user_id = ${me.id}`
  await signInToWeb(me.id)
  return done()
}

// ───────────── Stories and passages ─────────────

export async function createStory(_: Result | null, form: FormData): Promise<Result> {
  await requireTeacher()
  const title = str(form.get('title'), 200)
  if (!title) return fail('Give the story a title.')
  const id = await db().begin(async (tx) => {
    const [s] = await tx`insert into stories (title, author, position)
      values (${title}, ${str(form.get('author'), 200)}, (select coalesce(max(position), 0) + 1 from stories)) returning id`
    await tx`insert into passages (story_id, attraction_key) select ${s.id}::uuid, key from attractions`
    return s.id as string
  })
  revalidatePath('/', 'layout')
  redirect(`/stories/${id}`)
}

/** Adds whichever sample stories and tests are missing. */
export async function addSamples(): Promise<Result> {
  await requireTeacher()
  await db().begin((tx) => loadSeed(tx))
  return done()
}

export async function updateStory(id: string, input: Record<string, unknown>): Promise<Result> {
  await requireTeacher()
  const title = str(input.title, 200)
  if (!title) return fail('Give the story a title.')
  if (!isUuid(id)) return GONE
  await db()`update stories set title = ${title}, author = ${str(input.author, 200)}, summary = ${str(input.summary, 2000)},
    grade_level_id = ${idOrNull(input.grade_level_id)} where id = ${id}`
  return done()
}

/** The complete text, read in the app apart from the six short passages. */
export async function saveFullText(id: string, text: string): Promise<Result> {
  await requireTeacher()
  const full = str(text, MAX_STORY + 1) // one extra, so a longer text is refused and never cut short
  if (full.length > MAX_STORY) return fail(`The story is too long. The limit is ${MAX_STORY.toLocaleString('en')} characters.`)
  if (!isUuid(id)) return GONE
  const [row] = await db()`update stories set full_text = ${full} where id = ${id} returning id`
  return row ? done() : GONE
}

/** The picture the app shows for this level. */
export async function saveLevelPicture(id: string, url: string): Promise<Result> {
  await requireTeacher()
  const cover = image(url)
  if (cover === undefined) return BAD_IMAGE
  if (!isUuid(id)) return GONE
  await db()`update stories set cover_url = ${cover} where id = ${id}`
  return done()
}

export async function setStoryStatus(id: string, publish: boolean): Promise<Result> {
  await requireTeacher()
  if (!isUuid(id)) return GONE
  const sql = db()
  if (publish) {
    const gaps = await storyGaps(sql, id)
    if (gaps.length) return fail(`Not ready to publish: ${gaps.join('; ')}.`)
  }
  await sql`update stories set status = ${publish ? 'published' : 'draft'},
    published_at = case when ${publish} then coalesce(published_at, now()) else published_at end where id = ${id}`
  return done()
}

export async function moveStory(id: string, up: boolean): Promise<Result> {
  await requireTeacher()
  return move('stories', id, up)
}

export async function deleteStory(id: string): Promise<Result> {
  await requireTeacher()
  if (!isUuid(id)) return GONE
  await db()`delete from stories where id = ${id}`
  revalidatePath('/', 'layout')
  redirect('/stories')
}

export async function savePassage(id: string, input: Record<string, unknown>): Promise<Result> {
  await requireTeacher()
  const img = image(input.image_url), body = str(input.body, MAX_PASSAGE + 1)
  if (body.length > MAX_PASSAGE) return fail('This passage is too long. Put the complete text in the story\'s Whole story box.')
  if (img === undefined) return BAD_IMAGE
  if (!isUuid(id)) return GONE
  if (!['easy', 'medium', 'hard'].includes(input.difficulty as string)) return fail('Choose a difficulty.')
  const sql = db()
  const [p] = await sql`select s.status from passages p join stories s on s.id = p.story_id where p.id = ${id}`
  if (!p) return GONE
  if (!body && p.status === 'published') return fail('Students are using this story, so the passage cannot be blank.')
  await sql`update passages set title = ${str(input.title, 200)}, body = ${body}, image_url = ${img},
    difficulty = ${input.difficulty as string} where id = ${id}`
  return done()
}

/** Swaps places with the neighbour, renumbering so gaps and ties never matter. */
async function move(table: 'stories' | 'questions', id: string, up: boolean): Promise<Result> {
  if (!isUuid(id)) return GONE
  return db().begin(async (tx) => {
    const rows = table === 'stories'
      ? await tx`select id, position from stories order by position, created_at for update`
      : await tx`select q.id, q.position from questions q join questions me on me.id = ${id}
          and (q.passage_id = me.passage_id or q.assessment_id = me.assessment_id)
          order by q.position, q.id for update of q`
    const from = rows.findIndex((r) => r.id === id), to = from + (up ? -1 : 1)
    if (from < 0) return GONE
    if (to < 0 || to >= rows.length) return { ok: true }
    const order = rows.map((r) => r.id as string)
    ;[order[from], order[to]] = [order[to], order[from]]
    for (const [i, rowId] of order.entries())
      await tx`update ${tx(table)} set position = ${i + 1} where id = ${rowId} and position <> ${i + 1}`
    return done()
  })
}

// ───────────── Questions ─────────────

export async function saveQuestion(
  target: { passage_id: string } | { assessment_id: string }, id: string | null, input: Record<string, unknown>,
): Promise<Result> {
  await requireTeacher()
  const sql = db()
  const passageId = 'passage_id' in target ? target.passage_id : null
  const assessmentId = 'assessment_id' in target ? target.assessment_id : null
  if (!isUuid(passageId ?? assessmentId) || (id !== null && !isUuid(id))) return GONE
  const type = input.type as QuestionType
  if (!Object.hasOwn(QUESTION_TYPES, type)) return fail('Choose a question type.')
  if (type === 'essay') {
    const [a] = passageId
      ? await sql`select a.essays from passages p join attractions a on a.key = p.attraction_key where p.id = ${passageId}`
      : [{ essays: false }]
    if (!a?.essays) return fail('Essays belong in Story Castle and Treasure Island. Use a question with a set answer here.')
  }
  const prompt = str(input.prompt, 3000), img = image(input.image_url), points = int(input.points, 1, 100)
  if (!prompt) return fail('Write the question.')
  if (img === undefined) return BAD_IMAGE
  if (points === null) return fail('Points must be a whole number from 1 to 100.')
  const data = parseData(type, input.data)
  if (!data.ok) return fail(data.error)
  const explanation = str(input.explanation, 3000)
  if (!explanation) return fail('Add an explanation. Students see it right after they answer.')
  const row = { type, prompt, image_url: img, data: sql.json(data.value as never), points, explanation, hint: str(input.hint, 1000) }
  if (id) {
    const changed = await sql`update questions set ${sql(row)} where id = ${id}
      and (passage_id = ${passageId} or assessment_id = ${assessmentId}) returning id`
    return changed.length ? done() : GONE
  }
  const [parent] = passageId ? await sql`select 1 from passages where id = ${passageId}`
    : await sql`select 1 from assessments where id = ${assessmentId}`
  if (!parent) return GONE
  const [{ next }] = await sql`select coalesce(max(position), 0) + 1 as next from questions
    where passage_id = ${passageId} or assessment_id = ${assessmentId}`
  await sql`insert into questions ${sql({ ...row, passage_id: passageId, assessment_id: assessmentId, position: next })}`
  return done()
}

export async function moveQuestion(id: string, up: boolean): Promise<Result> {
  await requireTeacher()
  return move('questions', id, up)
}

export async function deleteQuestion(id: string): Promise<Result> {
  await requireTeacher()
  if (!isUuid(id)) return GONE
  const sql = db()
  const [q] = await sql`
    select coalesce(s.status, a.status) as status,
      (select count(*)::int from questions o where o.passage_id = q.passage_id or o.assessment_id = q.assessment_id) as total
    from questions q left join passages p on p.id = q.passage_id left join stories s on s.id = p.story_id
    left join assessments a on a.id = q.assessment_id where q.id = ${id}`
  if (q?.status === 'published' && q.total === 1)
    return fail('This is the only question here and students are using it. Add another before deleting this one.')
  await sql`delete from questions where id = ${id}`
  return done()
}

// ───────────── Pretest and posttest ─────────────

export async function createAssessment(_: Result | null, form: FormData): Promise<Result> {
  await requireTeacher()
  const kind = form.get('kind'), title = str(form.get('title'), 200)
  if (kind !== 'pretest' && kind !== 'posttest') return fail('Choose pretest or posttest.')
  if (!title) return fail('Give the test a title.')
  const [a] = await db()`insert into assessments (kind, title) values (${kind}, ${title}) returning id`
  revalidatePath('/', 'layout')
  redirect(`/tests/${a.id}`)
}

export async function updateAssessment(id: string, input: Record<string, unknown>): Promise<Result> {
  await requireTeacher()
  const title = str(input.title, 200)
  if (!title) return fail('Give the test a title.')
  if (!isUuid(id)) return GONE
  await db()`update assessments set title = ${title}, instructions = ${str(input.instructions, 2000)},
    passage = ${str(input.passage, 60_000)}, grade_level_id = ${idOrNull(input.grade_level_id)} where id = ${id}`
  return done()
}

export async function setAssessmentStatus(id: string, publish: boolean): Promise<Result> {
  await requireTeacher()
  if (!isUuid(id)) return GONE
  const sql = db()
  const [{ n }] = await sql`select count(*)::int as n from questions where assessment_id = ${id}`
  if (publish && !n) return fail('Add at least one question before publishing.')
  await sql`update assessments set status = ${publish ? 'published' : 'draft'} where id = ${id}`
  return done()
}

export async function deleteAssessment(id: string): Promise<Result> {
  await requireTeacher()
  if (!isUuid(id)) return GONE
  await db()`delete from assessments where id = ${id}`
  revalidatePath('/', 'layout')
  redirect('/tests')
}

// ───────────── Essays ─────────────

export async function scoreEssay(attemptId: string, questionId: string, _: Result | null, form: FormData): Promise<Result> {
  const me = await requireTeacher()
  const raw = str(form.get('score')), score = Number(raw)
  if (!raw || !Number.isFinite(score) || score < 0) return fail('Enter a score.')
  if (!isUuid(attemptId) || !isUuid(questionId)) return GONE
  const ok = await gradeEssay(me.id, attemptId, questionId, Math.round(score * 100) / 100, str(form.get('feedback'), 3000))
  return ok ? done() : fail('That score is higher than the question allows.')
}

// ───────────── Classes ─────────────

export async function addGrade(_: Result | null, form: FormData): Promise<Result> {
  await requireTeacher()
  const name = str(form.get('name'), 80), category = str(form.get('category'))
  if (!name) return fail('Name the grade level.')
  if (!['elementary', 'secondary', 'tertiary'].includes(category)) return fail('Choose elementary, secondary or tertiary.')
  const [row] = await db()`insert into grade_levels (name, category, position)
    values (${name}, ${category}, (select coalesce(max(position), 0) + 1 from grade_levels)) on conflict do nothing returning id`
  return row ? done() : fail('That grade level already exists.')
}

export async function deleteGrade(id: string): Promise<Result> {
  await requireTeacher()
  if (!isUuid(id)) return GONE
  const sql = db()
  const [used] = await sql`select 1 from sections where grade_level_id = ${id} limit 1`
  if (used) return fail('Remove its sections first.')
  await sql`delete from grade_levels where id = ${id}`
  return done()
}

export async function addSection(gradeId: string, _: Result | null, form: FormData): Promise<Result> {
  await requireTeacher()
  const name = str(form.get('name'), 80)
  if (!name) return fail('Name the section.')
  if (!isUuid(gradeId)) return GONE
  const [row] = await db()`insert into sections (grade_level_id, name) select id, ${name} from grade_levels
    where id = ${gradeId} on conflict do nothing returning id`
  return row ? done() : fail('That section already exists.')
}

export async function deleteSection(id: string): Promise<Result> {
  await requireTeacher()
  if (!isUuid(id)) return GONE
  const sql = db()
  const [{ n }] = await sql`select count(*)::int as n from users where section_id = ${id}`
  if (n) return fail(`${n} ${n === 1 ? 'student is' : 'students are'} in this section. Move them first.`)
  await sql`delete from sections where id = ${id}`
  return done()
}

// ───────────── Students ─────────────

export async function updateStudent(id: string, input: Record<string, unknown>): Promise<Result> {
  await requireTeacher()
  const name = str(input.full_name, 200), schoolId = str(input.school_id)
  const problem = nameProblem(name) ?? schoolIdProblem(schoolId)
  if (problem) return fail(problem)
  if (!isUuid(id) || !isUuid(input.section_id)) return fail('Choose a section.')
  const sql = db()
  const [taken] = await sql`select 1 from users where lower(school_id) = ${schoolId.toLowerCase()} and id <> ${id}`
  if (taken) return fail('Another account already uses that school ID.')
  await sql`update users set full_name = ${name}, school_id = ${schoolId}, section_id = ${input.section_id},
    is_active = ${input.is_active === true} where id = ${id} and role = 'student'`
  return done()
}

export async function resetStudentPassword(id: string, _: Result | null, form: FormData): Promise<Result> {
  await requireTeacher()
  const problem = passwordProblem(form.get('password'))
  if (problem) return fail(problem)
  if (!isUuid(id)) return GONE
  const sql = db()
  const [row] = await sql`update users set password_hash = ${await hashPassword(form.get('password') as string)}
    where id = ${id} and role = 'student' returning school_id`
  if (!row) return GONE
  await sql`delete from sessions where user_id = ${id}`
  await sql`delete from throttle_events where key = ${`login:${row.school_id.toLowerCase()}`}`
  return done()
}

export async function deleteStudent(id: string): Promise<Result> {
  await requireTeacher()
  if (!isUuid(id)) return GONE
  await db()`delete from users where id = ${id} and role = 'student'`
  revalidatePath('/', 'layout')
  redirect('/students')
}

// ───────────── Settings ─────────────

export async function saveScoring(_: Result | null, form: FormData): Promise<Result> {
  await requireTeacher()
  const pass = int(form.get('pass_percent'), 1, 100), retry = int(form.get('retry_percent'), 0, 99)
  const coins = int(form.get('coins_per_level'), 0, 10_000), bonus = int(form.get('perfect_bonus'), 0, 10_000)
  const book = int(form.get('stars_per_book'), 1, 1000)
  if (pass === null || retry === null || coins === null || bonus === null || book === null)
    return fail('Every box needs a whole number. Percentages go up to 100.')
  if (retry >= pass) return fail('The retry score must be lower than the passing score.')
  await db()`update game_settings set pass_percent = ${pass}, retry_percent = ${retry}, coins_per_level = ${coins},
    perfect_bonus = ${bonus}, stars_per_book = ${book}`
  return done()
}

export async function saveAttraction(key: string, input: Record<string, unknown>): Promise<Result> {
  await requireTeacher()
  const img = image(input.image_url), stars = int(input.unlock_stars, 0, 10_000), instructions = str(input.instructions, 2000)
  if (img === undefined) return BAD_IMAGE
  if (stars === null) return fail('Stars to unlock must be a whole number.')
  if (!instructions) return fail('Write the mission instructions.')
  await db()`update attractions set instructions = ${instructions}, image_url = ${img}, unlock_stars = ${stars} where key = ${str(key)}`
  return done()
}

export async function saveRanks(rows: { number: number; title: string; min_stars: number }[]): Promise<Result> {
  await requireTeacher()
  if (!Array.isArray(rows)) return GONE
  const clean = rows.map((r) => ({ number: int(r.number, 1, 1000), title: str(r.title, 80), min: int(r.min_stars, 0, 100_000) }))
    .sort((a, b) => (a.number ?? 0) - (b.number ?? 0))
  if (clean.some((r) => r.number === null || !r.title || r.min === null)) return fail('Every rank needs a title and a number of stars.')
  if (clean[0]?.min !== 0) return fail('The first rank must start at 0 stars so every student has a title.')
  if (clean.some((r, i) => i > 0 && r.min! <= clean[i - 1].min!)) return fail('Each rank must need more stars than the one before it.')
  return db().begin(async (tx) => {
    const [{ n }] = await tx`select count(*)::int as n from ranks`
    if (n !== clean.length) return fail('The ranks changed. Refresh the page.')
    await tx`update ranks set min_stars = min_stars + 1000000` // step aside so the unique rule allows any new order
    for (const r of clean) await tx`update ranks set title = ${r.title}, min_stars = ${r.min} where number = ${r.number}`
    return done()
  })
}

export async function imageUploadTicket() {
  await requireTeacher()
  return signUpload('content')
}
