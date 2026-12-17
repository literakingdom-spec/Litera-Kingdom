import { ApiError, open, readJson } from '@/lib/api'
import { createSession, throttled } from '@/lib/auth'
import { studentProfile } from '@/lib/progress'
import { registerStudent } from '@/lib/students'

export const POST = open(async (request, origin) => {
  const body = await readJson(request)
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'
  // Generous, because a whole school can share one address.
  if (await throttled(`register:${ip}`, 200, 60)) throw new ApiError(429, 'Too many registrations from here. Try again in an hour.', 'too_many_tries')
  if (typeof body.avatar_url === 'string') body.avatar_url = body.avatar_url.replace(`${origin}/`, '/')
  const result = await registerStudent(body)
  if ('error' in result) throw new ApiError(422, result.error, result.code)
  return { ...(await createSession(result.id, 'mobile')), profile: await studentProfile(result.id, origin) }
})
