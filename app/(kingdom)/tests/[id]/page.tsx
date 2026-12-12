import { notFound } from 'next/navigation'
import { deleteAssessment, setAssessmentStatus } from '@/app/actions'
import { Head } from '@/components/bits'
import { AssessmentForm } from '@/components/content-forms'
import { Modal } from '@/components/modal'
import { Questions } from '@/components/questions'
import { ActionButton } from '@/components/ui'
import { requireTeacher } from '@/lib/auth'
import { db } from '@/lib/db'
import { isUuid } from '@/lib/progress'
import type { Question } from '@/lib/questions'
import { listGrades } from '@/lib/students'

export default async function Test({ params }: { params: Promise<{ id: string }> }) {
  await requireTeacher()
  const { id } = await params
  if (!isUuid(id)) notFound()
  const sql = db()
  const [[t], questions, grades] = await Promise.all([
    sql`select a.*, (select count(*)::int from attempts x where x.assessment_id = a.id) as taken from assessments a where id = ${id}`,
    sql<Question[]>`select id, type, prompt, image_url, data, points, explanation, hint, position
      from questions where assessment_id = ${id} order by position, id`,
    listGrades(),
  ])
  if (!t) notFound()
  const live = t.status === 'published'
  return (
    <div className="stack">
      <Head title={t.title} back={['/tests', 'Pretest and posttest']}>
        <p>{t.kind === 'pretest' ? 'Pretest' : 'Posttest'}. {live ? 'Students can take it now.' : 'Draft. Students cannot see it.'}</p>
        <>
          <ActionButton className="btn danger" action={deleteAssessment.bind(null, id)}
            confirm={`Delete “${t.title}” for good?${t.taken ? ` This also deletes the results of ${t.taken} students.` : ''}`}>Delete test</ActionButton>
          <ActionButton className={live ? 'btn' : 'btn primary'} done={live ? 'Test unpublished' : 'Test published'} action={setAssessmentStatus.bind(null, id, !live)}>{live ? 'Unpublish' : 'Publish test'}</ActionButton>
        </>
      </Head>
      {live && t.taken > 0 && <p className="note warn">{t.taken} {t.taken === 1 ? 'student has' : 'students have'} already taken this test. Changing its questions now makes their scores harder to compare with later ones.</p>}
      <section className="panel stack-s">
        <div className="between">
          <h2>Test details</h2>
          <Modal className="btn s" label="Edit details" title="Edit test details">
            <AssessmentForm test={{ id, title: t.title, instructions: t.instructions, passage: t.passage, grade_level_id: t.grade_level_id ?? '' }}
              grades={grades.map((g) => ({ id: g.id, name: g.name }))} />
          </Modal>
        </div>
        <dl className="facts">
          <dt>For</dt><dd>{grades.find((g) => g.id === t.grade_level_id)?.name ?? 'Every grade level'}</dd>
          <dt>Instructions</dt><dd>{t.instructions || 'None yet'}</dd>
          <dt>Passage</dt><dd className="passage">{t.passage || 'None'}</dd>
        </dl>
      </section>
      <section className="panel stack-s"><Questions target={{ assessment_id: id }} questions={[...questions]} essays={false} /></section>
    </div>
  )
}
