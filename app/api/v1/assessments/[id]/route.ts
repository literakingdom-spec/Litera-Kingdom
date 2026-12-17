import { ApiError, forStudent } from '@/lib/api'
import { assessmentForPhone, assessmentSnapshot, visibleAssessments } from '@/lib/content'
import { db } from '@/lib/db'

/** A pretest or posttest. Answers are left out; the server scores it on sync. */
export const GET = forStudent(async (_request, { params, student }) => {
  const visible = await visibleAssessments(db(), student.id)
  const snapshot = visible.some((a) => a.id === params.id) ? await assessmentSnapshot(params.id) : null
  if (!snapshot) throw new ApiError(404, 'That test is not available.', 'not_found')
  return { assessment: assessmentForPhone(snapshot) }
})
