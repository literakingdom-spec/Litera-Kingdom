import { forStudent } from '@/lib/api'
import { manifest } from '@/lib/progress'

export const GET = forStudent(async (_request, { student, origin }) => ({ stories: (await manifest(student.id, origin)).stories }))
