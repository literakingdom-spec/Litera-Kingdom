// A throwaway Postgres for trying the site without Supabase.
//   npm run db:local      then, in another terminal:  npm run dev
// with DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5433/postgres in .env.local
// Data is kept in .localdb/ (delete the folder to start over).
import { PGlite } from '@electric-sql/pglite'
import { PGLiteSocketServer } from '@electric-sql/pglite-socket'
import { readFileSync, readdirSync } from 'node:fs'

const dataDir = process.env.LOCAL_DB_DIR ?? '.localdb'
const port = Number(process.env.LOCAL_DB_PORT ?? 5433)
const db = await PGlite.create({ dataDir: dataDir === 'memory' ? undefined : dataDir })

const { rows } = await db.query(`select to_regclass('public.users') as t`)
if (!rows[0].t) {
  const dir = new URL('../supabase/migrations/', import.meta.url)
  for (const file of readdirSync(dir).sort()) {
    await db.exec(readFileSync(new URL(file, dir), 'utf8'))
    console.log('applied', file)
  }
}

const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1', maxConnections: 20 })
await server.start()
console.log(`Local database ready on 127.0.0.1:${port}`)
