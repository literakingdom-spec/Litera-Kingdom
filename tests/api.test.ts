// Plays the part of the phone app against a running server.
//   npm run db:local  ·  npm run dev  ·  npm run test:api
// It writes test data, so it refuses any database that is not on this computer.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, test } from 'node:test'
import postgres from 'postgres'
import { STORIES } from '../lib/seed/load.ts'

const BASE = process.env.BASE_URL ?? 'http://localhost:3000'
const DB = process.env.DATABASE_URL ?? 'postgres://postgres:postgres@127.0.0.1:5433/postgres'
if (!/@(localhost|127\.0\.0\.1)[:/]/.test(DB)) throw new Error('Run this against a local database only.')
const sql = postgres(DB, { prepare: false, max: 1 })
const tag = randomUUID().slice(0, 8)

let token = ''
async function api(method: string, path: string, body?: unknown, auth = token) {
  const r = await fetch(`${BASE}/api/v1${path}`, {
    method, headers: { 'Content-Type': 'application/json', ...(auth && { Authorization: `Bearer ${auth}` }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return { status: r.status, body: (await r.json()) as any }
}

// A grade of its own keeps this run separate from anything else in the database.
const [grade] = await sql`insert into grade_levels (category, name, position) values ('secondary', ${'Test ' + tag}, 99) returning id`
const [section] = await sql`insert into sections (grade_level_id, name) values (${grade.id}, 'Olympus') returning id`
async function addStory(title: string) {
  const [s] = await sql`insert into stories (title, cover_url, position, grade_level_id, status)
    values (${title}, '/levels/icarus.svg', (select coalesce(max(position), 0) + 1 from stories), ${grade.id}, 'published') returning id`
  for (const p of STORIES[0].passages) {
    const [row] = await sql`insert into passages (story_id, attraction_key, title, body)
      values (${s.id}, ${p.attraction_key}, ${p.title}, ${p.body}) returning id`
    for (const [i, q] of p.questions.entries())
      await sql`insert into questions (passage_id, type, prompt, data, points, explanation, hint, position)
        values (${row.id}, ${q.type}, ${q.prompt}, ${sql.json(q.data as any)}, ${q.points}, ${q.explanation}, ${q.hint ?? ''}, ${i})`
  }
  return s.id as string
}
const storyId = await addStory(`First ${tag}`), secondId = await addStory(`Second ${tag}`)
const [exam] = await sql`insert into assessments (kind, title, grade_level_id, status) values ('pretest', ${tag}, ${grade.id}, 'published') returning id`
const [examQ] = await sql`insert into questions (assessment_id, type, prompt, data, points, explanation)
  values (${exam.id}, 'true_false', 'Zeus is a god.', ${sql.json({ correct: true })}, 1, 'He is.') returning id`

after(async () => {
  await sql`delete from users where section_id = ${section.id}`
  await sql`delete from stories where grade_level_id = ${grade.id}`
  await sql`delete from assessments where id = ${exam.id}`
  await sql`delete from sections where id = ${section.id}`
  await sql`delete from grade_levels where id = ${grade.id}`
  await sql.end()
})

const right = (q: any) => (q.type === 'enumeration' ? q.answer.map((a: string[]) => a[0]) : q.answer)
const attempt = (p: any, version: number, answers: Record<string, unknown>) =>
  ({ id: randomUUID(), passage_id: p.id, version, completed_at: new Date(Date.now() - 60_000).toISOString(), answers })
const perfect = (p: any, v: number) => attempt(p, v, Object.fromEntries(p.questions.map((q: any) => [q.id, right(q)])))
const zone = (body: any, key: string) => body.attractions.find((a: any) => a.key === key)
/** The result of the first attempt just sent. */
const mine = (body: any) => body.results.find((r: any) => r.id === body.received[0].id)
let pack: any

test('config needs no sign-in and every picture it names exists', async () => {
  const { status, body } = await api('GET', '/config', undefined, '')
  assert.equal(status, 200)
  assert.equal(body.attractions.length, 6)
  assert.ok(body.ranks.length >= 10)
  const urls = [...body.attractions.flatMap((a: any) => [a.image_url, a.badge_url]), ...body.ranks.map((r: any) => r.badge_url),
    ...body.avatars, body.book_url, body.map_url, body.logo_url, body.champion_badge_url]
  for (const u of urls.filter((u) => u.startsWith(BASE))) assert.equal((await fetch(u)).status, 200, u)
})

test('register, sign in, and refuse bad accounts', async () => {
  const me = { school_id: `S-${tag}`, full_name: 'Ana Peña', password: 'olive-tree-9', section_id: section.id }
  const made = await api('POST', '/auth/register', me, '')
  assert.equal(made.status, 200, JSON.stringify(made.body))
  assert.equal(made.body.profile.rank.title, 'Mortal Reader')
  assert.equal(made.body.profile.section, 'Olympus')
  assert.equal((await api('POST', '/auth/register', { ...me, school_id: me.school_id.toLowerCase() }, '')).status, 422)
  assert.equal((await api('POST', '/auth/register', { ...me, school_id: 'x-' + tag, password: 'short' }, '')).status, 422)
  assert.equal((await api('POST', '/auth/register', { ...me, school_id: 'y-' + tag, avatar_url: 'https://evil.example/a.png' }, '')).status, 422)
  assert.equal((await api('POST', '/auth/login', { school_id: me.school_id, password: 'wrong-password' }, '')).status, 401)
  assert.equal((await api('GET', '/progress', undefined, 'nonsense')).status, 401)
  const login = await api('POST', '/auth/login', { school_id: me.school_id.toLowerCase(), password: me.password }, '')
  assert.equal(login.status, 200)
  token = login.body.token
})

test('a student sees and downloads only published stories for their grade', async () => {
  const { body } = await api('GET', '/stories')
  assert.ok(body.stories.some((s: any) => s.id === storyId))
  pack = (await api('GET', `/stories/${storyId}`)).body.story
  assert.equal(pack.passages.length, 6)
  assert.deepEqual(pack.full_story, [])
  await sql`update stories set full_text = ${Array.from({ length: 100 }, (_, i) => `Paragraph ${i + 1}. ${'word '.repeat(90)}`).join('\n\n')} where id = ${storyId}`
  const before = pack.version
  pack = (await api('GET', `/stories/${storyId}`)).body.story
  assert.equal(pack.full_story.length, 100)
  assert.ok(pack.version > before, 'phones are told to download the new text')
  const [saved] = await sql`select data from content_snapshots where content_id = ${storyId} and version = ${pack.version}`
  assert.ok(!('full_text' in saved.data))
  assert.equal(pack.image_url, `${BASE}/levels/icarus.svg`)
  assert.equal((await fetch(pack.image_url)).status, 200)
  assert.equal(zone((await api('GET', '/progress')).body, 'story-castle').levels.find((l: any) => l.story_id === storyId).image_url, pack.image_url)
  assert.equal((await api('GET', `/stories/${randomUUID()}`)).status, 404)
  assert.equal((await api('GET', '/stories/not-an-id')).status, 404)
})

test('clearing a level pays 10 coins and one star, once, however often it is sent', async () => {
  const coaster = pack.passages.find((p: any) => p.attraction_key === 'plot-twist-coaster')
  const sent = perfect(coaster, pack.version)
  const first = await api('POST', '/sync', { attempts: [sent] })
  assert.equal(first.body.received[0].result, 'accepted', JSON.stringify(first.body))
  assert.equal(mine(first.body).percent, 100)
  assert.equal(mine(first.body).outcome, 'pass')
  assert.deepEqual([first.body.profile.coins, first.body.profile.stars], [10, 1])
  assert.equal(first.body.profile.rank.title, 'Scroll Bearer')
  assert.equal(zone(first.body, 'mystery-manor').unlocked, true, 'one star opens Mystery Manor')
  assert.equal(zone(first.body, 'treasure-island').unlocked, false)
  const levels = zone(first.body, 'plot-twist-coaster').levels.filter((l: any) => [storyId, secondId].includes(l.story_id))
  assert.equal(levels.at(-1).unlocked, true, 'the next level opens')

  const again = await api('POST', '/sync', { attempts: [sent, perfect(coaster, pack.version)] })
  assert.deepEqual(again.body.received.map((r: any) => r.result), ['duplicate', 'accepted'])
  assert.deepEqual([again.body.profile.coins, again.body.profile.stars], [10, 1])
})

test('a low score earns nothing and keeps the next level locked', async () => {
  const manor = pack.passages.find((p: any) => p.attraction_key === 'mystery-manor')
  const { body } = await api('POST', '/sync', { attempts: [attempt(manor, pack.version, {})] })
  assert.equal(mine(body).percent, 0)
  assert.equal(mine(body).outcome, 'repeat')
  assert.equal(body.profile.coins, 10)
  assert.equal(zone(body, 'mystery-manor').levels.find((l: any) => l.story_id === secondId).unlocked, false)
})

test('work done offline is scored against the version the student saw', async () => {
  const carousel = pack.passages.find((p: any) => p.attraction_key === 'poetry-carousel')
  const done = perfect(carousel, pack.version)
  await sql`delete from questions where id = ${carousel.questions[0].id}`
  await sql`update questions set data = '{"correct": false}' where passage_id = ${carousel.id} and type = 'true_false'`
  const { body } = await api('POST', '/sync', { attempts: [done] })
  assert.equal(mine(body).percent, 100)
  const now = body.stories.find((s: any) => s.id === storyId)
  assert.ok(now.version > pack.version, 'the edit tells phones to download again')
})

test('essays wait for a teacher', async () => {
  const castle = pack.passages.find((p: any) => p.attraction_key === 'story-castle')
  const answers = Object.fromEntries(castle.questions.map((q: any) => [q.id, 'Daedalus wants to be free.']))
  const { body } = await api('POST', '/sync', { attempts: [attempt(castle, pack.version, answers)] })
  assert.equal(mine(body).status, 'pending_review')
  assert.equal(mine(body).percent, null)
  assert.equal(zone(body, 'story-castle').levels.find((l: any) => l.story_id === storyId).pending_review, true)
})

test('a pretest hides its answers and can be taken once', async () => {
  const { body } = await api('GET', `/assessments/${exam.id}`)
  assert.ok(!JSON.stringify(body).includes('answer'))
  const take = (v: boolean) => ({ id: randomUUID(), assessment_id: exam.id, version: body.assessment.version, answers: { [examQ.id]: v } })
  const first = await api('POST', '/sync', { attempts: [take(true)] })
  assert.equal(mine(first.body).percent, 100)
  assert.equal(first.body.profile.coins, 20, 'tests give no coins')
  const second = await api('POST', '/sync', { attempts: [take(false)] })
  assert.equal(second.body.received[0].result, 'already_taken')
})

test('bad sync data is refused one item at a time', async () => {
  const { status, body } = await api('POST', '/sync', { attempts: [null, { id: 'x' }, { id: randomUUID(), answers: {} }, { id: randomUUID(), passage_id: randomUUID(), answers: {} }] })
  assert.equal(status, 200, JSON.stringify(body))
  assert.ok(body.received.every((r: any) => r.result === 'rejected' && r.reason))
  assert.equal((await api('POST', '/sync', { attempts: 'x' })).status, 422)
  assert.equal((await api('POST', '/sync', { last_synced_at: 'yesterday-ish' })).status, 422)
})

test('only changes since the last sync come back', async () => {
  const all = await api('POST', '/sync', {})
  assert.ok(all.body.results.length >= 5)
  const later = await api('POST', '/sync', { last_synced_at: new Date(Date.now() + 1000).toISOString() })
  assert.equal(later.body.results.length, 0)
})

test('the last rank never ends: its book number keeps rising', async () => {
  const [u] = await sql`select id from users where school_id = ${'S-' + tag}`
  const give = (n: number) => sql`insert into coin_ledger (student_id, passage_id, reason, coins)
    select ${u.id}, gen_random_uuid(), 'level_cleared', 10 from generate_series(1, ${n})`
  const rank = async () => (await api('GET', '/me')).body.profile.rank
  const [{ top, per }] = await sql`select (select max(min_stars) from ranks) as top, (select stars_per_book from game_settings) as per`
  await give(top - 2 - 1) // two stars so far, one short of the top
  assert.equal((await rank()).book_number, null)
  await give(1)
  assert.deepEqual([(await rank()).title, (await rank()).book_number], ['Homeric Legend', 1])
  await give(per * 40)
  assert.equal((await rank()).book_number, 41)
  assert.equal((await rank()).next_rank_stars, null)
})

test('repeated wrong passwords are slowed down', async () => {
  const statuses = []
  for (let i = 0; i < 11; i++) statuses.push((await api('POST', '/auth/login', { school_id: `S-${tag}`, password: 'nope-nope' }, '')).status)
  assert.equal(statuses.at(-1), 429)
  await sql`delete from throttle_events where key = ${`login:s-${tag}`}`
})

test('every error has a code the app can act on', async () => {
  const cases: [Promise<{ status: number; body: any }>, number, string][] = [
    [api('POST', '/auth/login', { school_id: 'nobody-' + tag, password: 'whatever-1' }, ''), 401, 'wrong_login'],
    [api('POST', '/auth/register', { school_id: `S-${tag}`, full_name: 'Ana Peña', password: 'olive-tree-9', section_id: section.id }, ''), 422, 'school_id_taken'],
    [api('POST', '/auth/register', { school_id: 'z', full_name: 'Ana Peña', password: 'olive-tree-9', section_id: section.id }, ''), 422, 'bad_school_id'],
    [api('POST', '/auth/register', { school_id: 'w-' + tag, full_name: 'Ana Peña', password: 'short', section_id: section.id }, ''), 422, 'bad_password'],
    [api('GET', '/me', undefined, 'nonsense'), 401, 'signed_out'],
    [api('GET', `/stories/${randomUUID()}`), 404, 'not_found'],
    [api('GET', '/no-such-place'), 404, 'not_found'],
    [api('POST', '/sync', { attempts: 'x' }), 422, 'bad_attempts'],
    [api('PATCH', '/me', { full_name: 'x' }), 422, 'bad_name'],
  ]
  for (const [call, status, code] of cases) {
    const { status: got, body } = await call
    assert.deepEqual([got, body.code, typeof body.error], [status, code, 'string'])
  }
  const { body } = await api('POST', '/sync', { attempts: [{ id: 'x' }, { id: randomUUID(), answers: {} }, { id: randomUUID(), passage_id: randomUUID(), answers: {} }] })
  assert.deepEqual(body.received.map((r: any) => r.code), ['bad_id', 'no_target', 'level_removed'])
  const again = await api('POST', '/sync', { attempts: [{ id: randomUUID(), assessment_id: exam.id, answers: {} }] })
  assert.deepEqual([again.body.received[0].result, again.body.received[0].code], ['already_taken', 'already_taken'])
})

test('changing the password signs out other phones', async () => {
  const old = token
  const r = await api('POST', '/me/password', { current_password: 'olive-tree-9', new_password: 'laurel-crown-7' })
  assert.equal(r.status, 200)
  token = r.body.token
  assert.equal((await api('GET', '/me', undefined, old)).status, 401)
  assert.equal((await api('GET', '/me')).status, 200)
})
