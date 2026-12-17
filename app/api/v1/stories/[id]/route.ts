import { ApiError, forStudent } from '@/lib/api'
import { storyForPhone, storySnapshot, visibleStories } from '@/lib/content'
import { db } from '@/lib/db'

/** The whole story package, with answers, for playing offline. */
export const GET = forStudent(async (_request, { params, student, origin }) => {
  const visible = await visibleStories(db(), student.id)
  const snapshot = visible.some((s) => s.id === params.id) ? await storySnapshot(params.id) : null
  if (!snapshot) throw new ApiError(404, 'That story is not available.', 'not_found')
  return { story: storyForPhone(snapshot, origin) }
})
