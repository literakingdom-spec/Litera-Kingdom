import { ApiError, forStudent, readJson } from '@/lib/api'
import { checkLogin, createSession, hashPassword, passwordProblem } from '@/lib/auth'
import { db } from '@/lib/db'

export const POST = forStudent(async (request, { student }) => {
  const body = await readJson(request)
  const login = await checkLogin(student.school_id, body.current_password)
  if (!login.ok) throw login.status === 401 ? new ApiError(422, 'Your current password is not right.', 'wrong_password') : new ApiError(login.status, login.error, login.code)
  const problem = passwordProblem(body.new_password)
  if (problem) throw new ApiError(422, problem, 'bad_password')
  const sql = db()
  await sql`update users set password_hash = ${await hashPassword(body.new_password)} where id = ${student.id}`
  await sql`delete from sessions where user_id = ${student.id}` // signs out every other phone
  return createSession(student.id, 'mobile')
})
