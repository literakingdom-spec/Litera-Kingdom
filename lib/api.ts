import 'server-only'
import { userForToken, type User } from './auth'

/** `message` is a sentence for the student. `code` never changes, so the app can act on it or translate it. */
export class ApiError extends Error {
  status: number
  code: string
  constructor(status: number, message: string, code: string) { super(message); this.status = status; this.code = code }
}

/** Address the phone reached us on, used to turn /ranks/1.svg into a full URL. */
export function originOf(request: Request) {
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  const proto = request.headers.get('x-forwarded-proto') ?? new URL(request.url).protocol.replace(':', '')
  return host ? `${proto}://${host}` : new URL(request.url).origin
}

export async function readJson(request: Request): Promise<Record<string, any>> {
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ApiError(400, 'Send a JSON object.', 'bad_json')
  return body
}

export const bearer = (request: Request) =>
  /^Bearer (\S+)$/i.exec(request.headers.get('authorization') ?? '')?.[1] ?? null

type Context = { params: Promise<any> }
type Handler = (request: Request, context: { params: any; student: User; origin: string }) => Promise<unknown>

async function respond(run: () => Promise<unknown>) {
  try {
    return Response.json(await run())
  } catch (e) {
    if (e instanceof ApiError) return Response.json({ error: e.message, code: e.code }, { status: e.status })
    console.error(e)
    return Response.json({ error: 'Something went wrong on the server. Try again.', code: 'server_error' }, { status: 500 })
  }
}

export const open = (handler: (request: Request, origin: string) => Promise<unknown>) =>
  (request: Request) => respond(() => handler(request, originOf(request)))

/** Wraps a route that needs a signed-in student. */
export const forStudent = (handler: Handler) => (request: Request, context: Context) =>
  respond(async () => {
    const token = bearer(request)
    const student = token ? await userForToken(token, 'mobile') : null
    if (student?.role !== 'student') throw new ApiError(401, 'Sign in again.', 'signed_out')
    return handler(request, { params: await context.params, student, origin: originOf(request) })
  })
