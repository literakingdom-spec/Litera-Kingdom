import { bearer, forStudent } from '@/lib/api'
import { endSession } from '@/lib/auth'

export const POST = forStudent(async (request) => {
  await endSession(bearer(request)!)
  return { ok: true }
})
