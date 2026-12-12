import 'server-only'
import postgres from 'postgres'

const globalDb = globalThis as unknown as { litera?: postgres.Sql }

function connect() {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL
  if (!url) throw new Error('DATABASE_URL is not set. See README.md, "Set up".')
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url)
  return postgres(url, {
    prepare: false, // required by Supabase's transaction pooler
    ssl: local ? false : 'require',
    max: local ? 1 : 5,
    // One query at a time per connection. Sending several without waiting makes
    // Supabase's pooler lose replies, and every later request then hangs.
    max_pipeline: 1,
    query_timeout: 20, // seconds; an error the page can show beats waiting forever
    queue_timeout: 20,
    idle_timeout: 20,
    types: {
      numeric: { to: 1700, from: [1700], serialize: String, parse: Number },
    } as never,
  })
}

/** Connects on first use, so `next build` does not need a database. */
export function db(): postgres.Sql {
  return (globalDb.litera ??= connect())
}

export type Tx = postgres.Sql | postgres.TransactionSql
