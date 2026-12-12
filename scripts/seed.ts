// Adds the three sample stories, the pretest and the posttest to the database in .env.
//   npm run seed        (Node 22.18 or newer; safe to run again)
import postgres from 'postgres'
import { loadSeed } from '../lib/seed/load.ts'

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL is missing. Fill in .env first.')
const sql = postgres(url, { prepare: false, max: 1, max_pipeline: 1, ssl: /@(localhost|127\.0\.0\.1)[:/]/.test(url) ? false : 'require' })
const added = await sql.begin((tx) => loadSeed(tx))
console.log(added.length ? `Added:\n- ${added.join('\n- ')}` : 'Everything is already there. Nothing was changed.')
await sql.end()
