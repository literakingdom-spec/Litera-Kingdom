import { ApiError, forStudent, readJson } from '@/lib/api'
import { attemptResults, isUuid, manifest, saveAttempt, studentProfile, studentProgress } from '@/lib/progress'

export const maxDuration = 60

/** Sends offline work up and brings scores, unlocks and the list of packages down, in one call. */
export const POST = forStudent(async (request, { student, origin }) => {
  const body = await readJson(request)
  const attempts = body.attempts ?? []
  if (!Array.isArray(attempts) || attempts.length > 50) throw new ApiError(422, 'Send attempts as a list of 50 or fewer.', 'bad_attempts')
  const since = body.last_synced_at ? new Date(body.last_synced_at) : null
  if (since && Number.isNaN(since.getTime())) throw new ApiError(422, 'last_synced_at is not a date.', 'bad_date')
  // A little early: anything saved while this runs is sent again next time rather than missed.
  const server_time = new Date(Date.now() - 5000).toISOString()

  const received = []
  for (const attempt of attempts) received.push(await saveAttempt(student.id, attempt))

  const ids = received.map((r) => r.id).filter(isUuid)
  const [results, profile, progress, content] = await Promise.all([
    attemptResults(student.id, { ids, since }),
    studentProfile(student.id, origin), studentProgress(student.id, origin), manifest(student.id, origin),
  ])
  return { server_time, received, results, profile, attractions: progress, ...content }
})
