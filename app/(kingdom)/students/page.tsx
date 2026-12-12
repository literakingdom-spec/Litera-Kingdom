import type { Metadata } from 'next'
import Link from 'next/link'
import { Head, day, LevelProgress, percent, Rank } from '@/components/bits'
import { StudentForm } from '@/components/admin-forms'
import { SectionFilter } from '@/components/filter'
import { Modal } from '@/components/modal'
import { requireTeacher } from '@/lib/auth'
import { db } from '@/lib/db'
import { isUuid } from '@/lib/progress'
import { listGrades } from '@/lib/students'

export const metadata: Metadata = { title: 'Students' }
const LIMIT = 200

export default async function Students({ searchParams }: { searchParams: Promise<{ section?: string; q?: string }> }) {
  await requireTeacher()
  const { section = '', q = '' } = await searchParams
  const sql = db()
  const like = `%${q.trim().replace(/[\\%_]/g, '\\$&')}%`
  const [students, grades] = await Promise.all([
    sql`select s.*, g.current_level, g.levels_total, g.levels_completed, g.percent, (select avg(best_percent) from level_results l where l.student_id = s.id) as average
        from student_profiles s left join student_progress g on g.student_id = s.id where true
        ${isUuid(section) ? sql`and section_id = ${section}` : sql``}
        ${q.trim() ? sql`and (full_name ilike ${like} or school_id ilike ${like})` : sql``}
        order by s.full_name limit ${LIMIT}`,
    listGrades(),
  ])
  return (
    <div className="stack">
      <Head title="Students"><p>Students register themselves in the app. Open a profile to fix details, reset a password or see progress.</p></Head>
      <div className="row" style={{ alignItems: 'end' }}>
        <SectionFilter grades={grades} value={section} />
        <form className="row grow" style={{ alignItems: 'end' }}>
          {section && <input type="hidden" name="section" value={section} />}
          <label className="field grow">Name or school ID<input type="search" name="q" defaultValue={q} /></label>
          <button className="btn">Search</button>
        </form>
      </div>
      <section className="panel">
        {students.length === 0 ? <p>{q || section ? 'No students match. Try another name or section.' : 'No students have registered yet. They can register in the app, or at /register on this website.'}</p> : (
          <div className="scroll"><table className="cards roster">
            <thead><tr><th>Student</th><th>Grade and section</th><th>Progress</th><th>Rank</th><th className="r">Stars</th><th className="r">Coins</th><th className="r">Average</th><th>Last online</th><th><span className="sr">Edit</span></th></tr></thead>
            <tbody>{students.map((s) => (
              <tr key={s.id}>
                <td><div className="person"><img className="avatar" src={s.avatar_url ?? '/avatars/athena.svg'} alt="" />
                  <div><Link href={`/students/${s.id}`}><strong>{s.full_name}</strong></Link><div className="small muted num">{s.school_id}{!s.is_active && ', turned off'}</div></div></div></td>
                <td data-label="Section">{s.grade}, {s.section}</td>
                <td data-label="Progress"><LevelProgress at={s} /></td>
                <td data-label="Rank"><Rank s={s} /></td>
                <td className="r" data-label="Stars">{s.stars}</td><td className="r" data-label="Coins">{s.coins}</td><td className="r" data-label="Average">{percent(s.average)}</td>
                <td className="small muted" data-label="Last online" style={{ whiteSpace: 'nowrap' }}>{day(s.last_seen_at)}</td>
                <td><Modal className="btn s" label="Edit" aria={`Edit ${s.full_name}`} title="Edit student account">
                  <StudentForm grades={grades} student={{ id: s.id, full_name: s.full_name, school_id: s.school_id, section_id: s.section_id, is_active: s.is_active }} />
                </Modal></td>
              </tr>))}</tbody>
          </table></div>
        )}
        {students.length === LIMIT && <p className="small muted">Showing the first {LIMIT}. Search or choose a section to narrow the list.</p>}
      </section>
    </div>
  )
}
