import { forStudent } from '@/lib/api'
import { studentProfile, studentProgress } from '@/lib/progress'

export const GET = forStudent(async (_request, { student, origin }) => ({
  profile: await studentProfile(student.id, origin),
  attractions: await studentProgress(student.id, origin),
}))
