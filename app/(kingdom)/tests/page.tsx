import type { Metadata } from 'next'
import Link from 'next/link'
import { createAssessment } from '@/app/actions'
import { Head, percent } from '@/components/bits'
import { FormButtons, Modal } from '@/components/modal'
import { ActionForm } from '@/components/ui'
import { requireTeacher } from '@/lib/auth'
import { db } from '@/lib/db'

export const metadata: Metadata = { title: 'Pretest and posttest' }

export default async function Tests() {
  await requireTeacher()
  const tests = await db()`
    select a.*, g.name as grade, (select count(*)::int from questions q where q.assessment_id = a.id) as questions,
      (select count(*)::int from attempts t where t.assessment_id = a.id) as taken,
      (select avg(percent) from attempts t where t.assessment_id = a.id) as average
    from assessments a left join grade_levels g on g.id = a.grade_level_id order by a.kind desc, a.created_at`
  return (
    <div className="stack">
      <Head title="Pretest and posttest">
        <p>Give the pretest before students start and the posttest when they finish. Each student can take a test once, and answers never leave the server.</p>
        <Modal className="btn primary" label="Add test" title="Add a test">
          <ActionForm action={createAssessment}>
            <div className="seg">
              <label><input type="radio" name="kind" value="pretest" defaultChecked />Pretest</label>
              <label><input type="radio" name="kind" value="posttest" />Posttest</label>
            </div>
            <label className="field">Title<input name="title" required maxLength={200} /></label>
            <FormButtons>Add test</FormButtons>
          </ActionForm>
        </Modal>
      </Head>
      <section className="panel">
        {tests.length === 0 ? <p>No tests yet. Choose Add test to make a pretest.</p> : (
          <div className="scroll"><table className="cards">
            <thead><tr><th>Test</th><th>For</th><th>Status</th><th className="r">Questions</th><th className="r">Taken</th><th className="r">Average</th></tr></thead>
            <tbody>{tests.map((t) => (
              <tr key={t.id}>
                <td><Link href={`/tests/${t.id}`}><strong>{t.title}</strong></Link><div className="small muted">{t.kind === 'pretest' ? 'Pretest' : 'Posttest'}</div></td>
                <td data-label="For">{t.grade ?? 'Every grade level'}</td>
                <td data-label="Status"><span className={`tag ${t.status === 'published' ? 'good' : 'warn'}`}>{t.status === 'published' ? 'Published' : 'Draft'}</span></td>
                <td className="r" data-label="Questions">{t.questions}</td><td className="r" data-label="Taken">{t.taken}</td><td className="r" data-label="Average">{percent(t.average)}</td>
              </tr>))}</tbody>
          </table></div>
        )}
      </section>
    </div>
  )
}
