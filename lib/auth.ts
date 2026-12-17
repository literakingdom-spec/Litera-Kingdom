import 'server-only'
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { db } from './db'

const COOKIE = 'lk_session'
const DAYS = { web: 7, mobile: 180 } // phones can be offline for a long time
const COST = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }

export interface User {
  id: string
  role: 'teacher' | 'student'
  school_id: string
  full_name: string
  avatar_url: string | null
}

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize('NFKC'), salt, 32, COST, (e, key) => (e ? reject(e) : resolve(key))))

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  return `scrypt$${salt.toString('base64')}$${(await derive(password, salt)).toString('base64')}`
}

const DUMMY = `scrypt$${Buffer.alloc(16).toString('base64')}$${Buffer.alloc(32).toString('base64')}`

async function passwordMatches(password: string, stored: string) {
  const [, salt, key] = stored.split('$')
  return timingSafeEqual(await derive(password, Buffer.from(salt, 'base64')), Buffer.from(key, 'base64'))
}

export function passwordProblem(password: unknown): string | null {
  if (typeof password !== 'string' || password.length < 8) return 'Use a password of at least 8 characters.'
  return password.length > 200 ? 'That password is too long.' : null
}

export function schoolIdProblem(id: string): string | null {
  return /^[A-Za-z0-9][A-Za-z0-9._-]{2,29}$/.test(id)
    ? null : 'A school ID is 3 to 30 letters, numbers, dots or dashes, with no spaces.'
}

/** Records one event and says whether `key` has gone over its limit. */
export async function throttled(key: string, limit: number, minutes: number) {
  const sql = db()
  const [{ n }] = await sql`
    select count(*)::int as n from throttle_events where key = ${key} and at > now() - make_interval(mins => ${minutes})`
  if (n >= limit) return true
  await sql`insert into throttle_events (key) values (${key})`
  if (Math.random() < 0.02) await sql`delete from throttle_events where at < now() - interval '1 day'`
  return false
}

export type LoginResult = { ok: true; user: User } | { ok: false; status: 401 | 403 | 429; code: string; error: string }

export async function checkLogin(schoolId: unknown, password: unknown): Promise<LoginResult> {
  const id = typeof schoolId === 'string' ? schoolId.trim() : ''
  const wrong = { ok: false, status: 401, code: 'wrong_login', error: 'That school ID and password do not match.' } as const
  if (!id || id.length > 60 || typeof password !== 'string' || !password || password.length > 200) return wrong
  const key = `login:${id.toLowerCase()}`
  if (await throttled(key, 10, 15))
    return { ok: false, status: 429, code: 'too_many_tries', error: 'Too many tries. Wait 15 minutes, then sign in again.' }
  const sql = db()
  const [row] = await sql`
    select id, role, school_id, full_name, avatar_url, password_hash, is_active
    from users where lower(school_id) = ${id.toLowerCase()}`
  const matches = await passwordMatches(password, row?.password_hash ?? DUMMY)
  if (!row || !matches) return wrong
  if (!row.is_active) return { ok: false, status: 403, code: 'account_off', error: 'This account is turned off. Ask your teacher.' }
  await sql`delete from throttle_events where key = ${key}`
  const { password_hash: _, is_active: __, ...user } = row
  return { ok: true, user: user as User }
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export async function createSession(userId: string, kind: 'web' | 'mobile') {
  const token = randomBytes(32).toString('base64url')
  const expires = new Date(Date.now() + DAYS[kind] * 86_400_000)
  const sql = db()
  await sql`delete from sessions where user_id = ${userId} and expires_at < now()`
  await sql`insert into sessions (token_hash, user_id, kind, expires_at)
            values (${hashToken(token)}, ${userId}, ${kind}, ${expires})`
  return { token, expires }
}

export async function endSession(token: string) {
  await db()`delete from sessions where token_hash = ${hashToken(token)}`
}

export async function userForToken(token: string, kind: 'web' | 'mobile'): Promise<User | null> {
  const sql = db()
  const [row] = await sql`
    select u.id, u.role, u.school_id, u.full_name, u.avatar_url, s.expires_at
    from sessions s join users u on u.id = s.user_id
    where s.token_hash = ${hashToken(token)} and s.kind = ${kind} and s.expires_at > now() and u.is_active`
  if (!row) return null
  const { expires_at, ...user } = row
  // Phones that keep syncing stay signed in.
  if (kind === 'mobile') {
    await sql`update users set last_seen_at = now() where id = ${row.id}`
    if (expires_at.getTime() - Date.now() < (DAYS.mobile / 2) * 86_400_000)
      await sql`update sessions set expires_at = now() + make_interval(days => ${DAYS.mobile})
                where token_hash = ${hashToken(token)}`
  }
  return user as User
}

// ── Website cookie ──

export async function signInToWeb(userId: string) {
  const { token, expires } = await createSession(userId, 'web')
  ;(await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', expires,
  })
}

export async function signOutOfWeb() {
  const jar = await cookies()
  const token = jar.get(COOKIE)?.value
  if (token) await endSession(token)
  jar.delete(COOKIE)
}

export const currentTeacher = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value
  const user = token ? await userForToken(token, 'web') : null
  return user?.role === 'teacher' ? user : null
})

/** Call at the top of every dashboard page, action and report. */
export async function requireTeacher(): Promise<User> {
  return (await currentTeacher()) ?? redirect('/login')
}
