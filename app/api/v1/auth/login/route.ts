import { ApiError, open, readJson } from '@/lib/api'
import { checkLogin, createSession } from '@/lib/auth'
import { studentProfile } from '@/lib/progress'

export const POST = open(async (request, origin) => {
  const body = await readJson(request)
  const login = await checkLogin(body.school_id, body.password)
  if (!login.ok) throw new ApiError(login.status, login.error, login.code)
  if (login.user.role !== 'student') throw new ApiError(403, 'Teachers sign in on the website.', 'teacher_account')
  return { ...(await createSession(login.user.id, 'mobile')), profile: await studentProfile(login.user.id, origin) }
})
