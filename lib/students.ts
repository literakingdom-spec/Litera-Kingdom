import 'server-only'
import { db } from './db'
import { hashPassword, passwordProblem, schoolIdProblem } from './auth'
import { isUuid } from './progress'
import { isOurImage } from './cloudinary'

export const AVATARS = ['athena', 'hermes', 'artemis', 'apollo', 'medusa', 'perseus', 'persephone', 'odysseus']
  .map((n) => `/avatars/${n}.svg`)

export const isAvatar = (url: unknown): url is string =>
  typeof url === 'string' && url.length < 500 && (AVATARS.includes(url) || isOurImage(url))

export function nameProblem(name: string) {
  return name.length < 2 || name.length > 120 ? 'Enter the full name.' : null
}

export interface Grade { id: string; category: string; name: string; sections: { id: string; name: string }[] }

export const listGrades = () => db()<Grade[]>`
  select g.id, g.category, g.name,
    coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name) order by s.name)
      filter (where s.id is not null), '[]') as sections
  from grade_levels g left join sections s on s.grade_level_id = g.id
  group by g.id order by g.position, g.name`

/** Used by the phone and the website's registration page. */
export async function registerStudent(input: Record<string, unknown>): Promise<{ id: string } | { error: string; code: string }> {
  const schoolId = typeof input.school_id === 'string' ? input.school_id.trim() : ''
  const name = typeof input.full_name === 'string' ? input.full_name.trim().replace(/\s+/g, ' ') : ''
  const problem = ([['bad_school_id', schoolIdProblem(schoolId)], ['bad_name', nameProblem(name)], ['bad_password', passwordProblem(input.password)]] as const)
    .find(([, p]) => p)
  if (problem) return { code: problem[0], error: problem[1]! }
  if (!isUuid(input.section_id)) return { code: 'bad_section', error: 'Choose a grade level and section.' }
  const avatar = input.avatar_url ? input.avatar_url : AVATARS[0]
  if (!isAvatar(avatar)) return { code: 'bad_avatar', error: 'Choose one of the avatars, or upload a photo after you register.' }
  const sql = db()
  const [section] = await sql`select 1 from sections where id = ${input.section_id}`
  if (!section) return { code: 'section_removed', error: 'That section no longer exists. Choose another.' }
  const hash = await hashPassword(input.password as string)
  const [row] = await sql`
    insert into users (role, school_id, full_name, password_hash, section_id, avatar_url)
    values ('student', ${schoolId}, ${name}, ${hash}, ${input.section_id}, ${avatar})
    on conflict do nothing returning id`
  return row ? { id: row.id } : { code: 'school_id_taken', error: 'That school ID is already registered. Sign in, or ask your teacher for help.' }
}
