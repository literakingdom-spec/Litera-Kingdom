import { ApiError, forStudent, readJson } from '@/lib/api'
import { db } from '@/lib/db'
import { studentProfile } from '@/lib/progress'
import { isAvatar, nameProblem } from '@/lib/students'

export const GET = forStudent(async (_request, { student, origin }) => ({ profile: await studentProfile(student.id, origin) }))

/** Students may change their name and avatar. School ID and section are changed by the teacher. */
export const PATCH = forStudent(async (request, { student, origin }) => {
  const body = await readJson(request)
  const name = body.full_name === undefined ? student.full_name : String(body.full_name).trim().replace(/\s+/g, ' ')
  const problem = nameProblem(name)
  if (problem) throw new ApiError(422, problem, 'bad_name')
  let avatar = student.avatar_url
  if (body.avatar_url !== undefined) {
    avatar = String(body.avatar_url).replace(`${origin}/`, '/')
    if (!isAvatar(avatar)) throw new ApiError(422, 'Choose one of the avatars or upload a photo.', 'bad_avatar')
  }
  await db()`update users set full_name = ${name}, avatar_url = ${avatar} where id = ${student.id}`
  return { profile: await studentProfile(student.id, origin) }
})
