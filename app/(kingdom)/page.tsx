import type { Metadata } from 'next'
import { Berkshire_Swash } from 'next/font/google'
import Link from 'next/link'
import { Chart } from '@/components/chart'
import { Kingdom } from '@/components/kingdom'
import { requireTeacher } from '@/lib/auth'
import { getAttractions, getSettings } from '@/lib/content'
import { db } from '@/lib/db'
import { kingdomReport } from '@/lib/reports'

export const metadata: Metadata = { title: 'Kingdom map' }

// A storybook hand for the title on the cloud, used only here.
const storybook = Berkshire_Swash({ subsets: ['latin'], weight: '400' })
const shortDay = (d: string) => new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(d))
const students = (n: number) => `${n} ${n === 1 ? 'student' : 'students'}`

export default async function Home() {
  await requireTeacher()
  const sql = db()
  const [attractions, [n], drafts, report, settings] = await Promise.all([
    getAttractions(),
    sql`select
      (select count(*)::int from users where role = 'student' and is_active) as students,
      (select count(*)::int from stories where status = 'published') as stories,
      (select count(*)::int from attempts where synced_at > now() - interval '7 days') as week,
      (select count(*)::int from attempt_answers where type = 'essay' and score is null) as essays,
      (select count(*)::int from sections) as sections`,
    sql`select id, title from stories where status = 'draft' order by position limit 5`,
    kingdomReport(),
    getSettings(),
  ])
  const finished = report.levels[0]?.finished ?? 0
  const steps = [
    n.sections === 0 && <>Add your sections in <Link href="/classes">Grades &amp; sections</Link>. Students choose one when they register.</>,
    n.stories === 0 && drafts.length === 0 && <>Add your first story in <Link href="/stories">Stories</Link>, or start from the sample.</>,
    ...drafts.map((d) => <>Finish and publish <Link href={`/stories/${d.id}`}>{d.title}</Link>. Students cannot see it yet.</>),
    n.essays > 0 && <><Link href="/essays">{n.essays} {n.essays === 1 ? 'essay is' : 'essays are'} waiting</Link> for your score. Students need it to open their next level.</>,
  ].filter(Boolean)
  return (
    <div className="stack">
      <Kingdom attractions={attractions.map(({ key, name }) => ({ key, name }))}>
        <h1 className={storybook.className}>Kingdom Map</h1>
        <p>Every story you open helps a reader soar.</p>
      </Kingdom>
      <div className="tiles">
        <div className="tile"><b>{n.students}</b><span>Active students</span></div>
        <div className="tile"><b>{n.stories}</b><span>Published stories</span></div>
        <div className="tile"><b>{n.week}</b><span>Activities synced in 7 days</span></div>
        <div className="tile"><b>{n.essays}</b><span>Essays to score</span></div>
      </div>
      <section className="panel stack-s">
        <h2>Activities finished in the last 14 days</h2>
        {report.days.some((d) => d.finished) ? (
          <Chart kind="line" name="Activities finished" rows={report.days.map((d) => ({ label: shortDay(d.day), value: d.finished, detail: `by ${students(d.students)}` }))} />
        ) : <p className="muted">Nothing finished in the last 14 days. This fills in as students play and go online.</p>}
      </section>
      <div className="cols">
        <section className="panel stack-s">
          <h2>Average score by attraction</h2>
          {report.zones.some((z) => z.average !== null) ? (
            <Chart kind="bars" name="Average score" percent mark={{ at: settings.pass_percent, label: 'Passing score' }}
              rows={report.zones.map((z) => ({ label: z.name, value: z.average, detail: z.students ? students(z.students) : 'No scores yet' }))} />
          ) : <p className="muted">Scores appear here after students finish their first activities.</p>}
        </section>
        <section className="panel stack-s">
          <h2>Where your students are now</h2>
          {report.levels.some((l) => l.students || l.finished) ? (
            <Chart kind="columns" name="Students" rows={[
              ...report.levels.map((l) => ({ label: `Level ${l.level}`, value: l.students })),
              ...(finished ? [{ label: 'All done', value: finished }] : []),
            ]} />
          ) : <p className="muted">Each student’s current level shows here after they register.</p>}
        </section>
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
