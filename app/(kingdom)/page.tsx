import type { Metadata } from 'next'
import Link from 'next/link'
import { Head } from '@/components/bits'
import { requireTeacher } from '@/lib/auth'
import { getAttractions } from '@/lib/content'
import { db } from '@/lib/db'

export const metadata: Metadata = { title: 'Kingdom map' }

// Centre of each building's base on kingdom-map.svg, in percent.
const SPOT: Record<string, [number, number]> = {
  'story-castle': [51.2, 39.5], 'plot-twist-coaster': [20.5, 49.5], 'mystery-manor': [82.5, 46.5],
  'poetry-carousel': [31.2, 86], 'treasure-island': [84.5, 89], 'drama-theater': [58, 84.5],
}

export default async function Home() {
  await requireTeacher()
  const sql = db()
  const [attractions, [n], drafts] = await Promise.all([
    getAttractions(),
    sql`select
      (select count(*)::int from users where role = 'student' and is_active) as students,
      (select count(*)::int from stories where status = 'published') as stories,
      (select count(*)::int from attempts where synced_at > now() - interval '7 days') as week,
      (select count(*)::int from attempt_answers where type = 'essay' and score is null) as essays,
      (select count(*)::int from sections) as sections`,
    sql`select id, title from stories where status = 'draft' order by position limit 5`,
  ])
  const steps = [
    n.sections === 0 && <>Add your sections in <Link href="/classes">Grades &amp; sections</Link>. Students choose one when they register.</>,
    n.stories === 0 && drafts.length === 0 && <>Add your first story in <Link href="/stories">Stories</Link>, or start from the sample.</>,
    ...drafts.map((d) => <>Finish and publish <Link href={`/stories/${d.id}`}>{d.title}</Link>. Students cannot see it yet.</>),
    n.essays > 0 && <><Link href="/essays">{n.essays} {n.essays === 1 ? 'essay is' : 'essays are'} waiting</Link> for your score. Students need it to open their next level.</>,
  ].filter(Boolean)
  return (
    <div className="stack">
      <Head title="Kingdom map"><p>Choose an attraction to see its passages and questions in every story.</p></Head>
      <div className="map">
        <img src="/kingdom-map.svg" alt="" width={1200} height={640} />
        {attractions.map((a) => (
          <Link key={a.key} href={`/stories?attraction=${a.key}`} style={{ left: `${SPOT[a.key]?.[0]}%`, top: `${SPOT[a.key]?.[1]}%` }}>{a.name}</Link>
        ))}
      </div>
      <div className="tiles">
        <div className="tile"><b>{n.students}</b><span>Active students</span></div>
        <div className="tile"><b>{n.stories}</b><span>Published stories</span></div>
        <div className="tile"><b>{n.week}</b><span>Activities synced in 7 days</span></div>
        <div className="tile"><b>{n.essays}</b><span>Essays to score</span></div>
      </div>
      {steps.length > 0 && (
        <section className="panel stack-s">
          <h2>What needs you next</h2>
          <ul className="stack-s">{steps.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </section>
      )}
    </div>
  )
}
