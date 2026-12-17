/** Any address under /api/v1 that does not exist answers in JSON, like the rest of the API. */
const missing = () => Response.json({ error: 'There is nothing at this address.', code: 'not_found' }, { status: 404 })

export const GET = missing
export const POST = missing
export const PATCH = missing
export const PUT = missing
export const DELETE = missing
