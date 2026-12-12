import type { Metadata } from 'next'
import { Head, percent } from '@/components/bits'
import { Chart } from '@/components/chart'
import { SectionFilter } from '@/components/filter'
import { PrintButton } from '@/components/ui'
import { requireTeacher } from '@/lib/auth'
import { getSettings } from '@/lib/content'
import { classReport } from '@/lib/reports'
import { listGrades } from '@/lib/students'

export const metadata: Metadata = { title: 'Reports' }

export default async function Reports({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  await requireTeacher()
  const { section = '' } = await searchParams
  const [r, grades, settings] = await Promise.all([classReport(section), listGrades(), getSettings()])
  const test = (kind: string) => r.tests.find((t) => t.kind === kind)
  const query = section ? `?section=${encodeURIComponent(section)}` : ''
  const hard = r.questions.filter((q) => q.average < settings.pass_percent)
  const gain = r.both.students ? Math.round(r.both.post - r.both.pre) : 0
  return (
    <div className="stack">
      <Head title="Reports"><p>Averages use each student’s best score on a level, so trying again never lowers them.</p><PrintButton /></Head>
      <SectionFilter grades={grades} value={section} />
      <div className="cols">
        <section className="panel stack-s">
          <h2>Pretest and posttest</h2>
          {r.tests.length === 0 ? <p className="muted">No test results yet.</p> : <>
            <Chart kind="bars" name="Average score" percent rows={[
              { label: 'Pretest', value: test('pretest')?.average ?? null, detail: `${test('pretest')?.taken ?? 0} taken`, color: '#b9780a' },
              { label: 'Posttest', value: test('posttest')?.average ?? null, detail: `${test('posttest')?.taken ?? 0} taken` },
            ]} />
            {r.both.students > 0 ? (
              <p>{r.both.students} {r.both.students === 1 ? 'student has' : 'students have'} taken both. Their average went from {percent(r.both.pre)} to {percent(r.both.post)}, {gain === 0 ? 'no change' : `${gain > 0 ? 'up' : 'down'} ${Math.abs(gain)} points`}, and {r.both.improved} improved.</p>
            ) : <p className="muted">No student has taken both tests yet, so there is no growth to show.</p>}
          </>}
        </section>
        <section className="panel stack-s">
          <h2>Average score by attraction</h2>
          {r.zones.some((z) => z.average !== null) ? (
            <Chart kind="bars" name="Average score" percent mark={{ at: settings.pass_percent, label: 'Passing score' }}
              rows={r.zones.map((z) => ({ label: z.name, value: z.average, detail: z.tried ? `${z.students} ${z.students === 1 ? 'student' : 'students'}, ${z.passed} of ${z.tried} levels passed` : 'No scores yet' }))} />
          ) : <p className="muted">Scores appear here after students sync.</p>}
        </section>
      </div>
      <section className="panel stack-s">
        <h2>Questions students find hardest</h2>
        {hard.length === 0 ? <p className="muted">{r.questions.length ? 'No question averages below the passing score.' : 'Scores appear here after students sync.'}</p> : (
          <div className="scroll"><table className="cards">
            <thead><tr><th>Question</th><th>Where</th><th className="r">Answered</th><th className="r">Average score</th></tr></thead>
            <tbody>{hard.map((q) => <tr key={q.question_id}><td>{q.prompt}</td><td className="muted" data-label="Where">{q.place}</td><td className="r" data-label="Answered">{q.answered}</td><td className="r" data-label="Average score">{percent(q.average)}</td></tr>)}</tbody>
          </table></div>
        )}
      </section>
      {!section && r.sections.length > 0 && (
        <section className="panel stack-s">
          <h2>Average score by section</h2>
          <Chart kind="bars" name="Average score" percent rows={r.sections.map((s) => ({ label: s.name, value: s.average, detail: `${s.students} ${s.students === 1 ? 'student' : 'students'}` }))} />
        </section>
      )}
      <section className="panel stack-s no-print">
        <h2>Download</h2>
        <p className="muted">CSV files open in Excel and Google Sheets. They contain student names, so store them safely.</p>
        <div className="row">
          {[['students', 'Student summary'], ['tests', 'Pretest and posttest'], ['activities', 'Every activity'], ['questions', 'Question analysis']].map(([k, label]) =>
            <a key={k} className="btn" href={`/reports/${k}.csv${query}`} download>{label}</a>)}
        </div>
      </section>
    </div>
  )
}
