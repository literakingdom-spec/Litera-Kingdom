import type { Metadata } from 'next'
import { addGrade, addSection, deleteGrade, deleteSection } from '@/app/actions'
import { Head } from '@/components/bits'
import { FormButtons, Modal } from '@/components/modal'
import { ActionButton, ActionForm } from '@/components/ui'
import { requireTeacher } from '@/lib/auth'
import { db } from '@/lib/db'
import { listGrades } from '@/lib/students'

export const metadata: Metadata = { title: 'Grades and sections' }
const GROUPS = [['elementary', 'Elementary'], ['secondary', 'Secondary'], ['tertiary', 'Tertiary']] as const

export default async function Classes() {
  await requireTeacher()
  const [grades, counts] = await Promise.all([
    listGrades(), db()`select section_id, count(*)::int as n from users where role = 'student' group by section_id`,
  ])
  const size = (id: string) => counts.find((c) => c.section_id === id)?.n ?? 0
  return (
    <div className="stack">
      <Head title="Grades and sections">
        <p>Students choose from this list when they register. A grade level with no sections is hidden from them.</p>
        <Modal className="btn primary" label="Add grade level" title="Add a grade level">
          <ActionForm action={addGrade} success="Grade level added">
            <label className="field">Name<input name="name" required maxLength={80} /></label>
            <label className="field">Category<select name="category">{GROUPS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
            <FormButtons>Add grade level</FormButtons>
          </ActionForm>
        </Modal>
      </Head>
      {GROUPS.map(([key, title]) => (
        <section className="panel" key={key}>
          <h2>{title}</h2>
          <div className="scroll"><table className="cards grades">
            <thead><tr><th>Grade level</th><th>Sections</th><th><span className="sr">Actions</span></th></tr></thead>
            <tbody>{grades.filter((g) => g.category === key).map((g) => (
              <tr key={g.id}>
                <td><strong>{g.name}</strong></td>
                <td>
                  <div className="row">
                    {g.sections.map((s) => (
                      <span className="tag" key={s.id} style={{ gap: '.4rem', padding: '.25rem .3rem .25rem .6rem' }}>
                        {s.name} <span className="muted">{size(s.id)}</span>
                        <ActionButton className="btn s" action={deleteSection.bind(null, s.id)} label={`Delete section ${s.name}`} confirm={`Delete section ${s.name}?`} yes="Delete section" done="Section deleted">×</ActionButton>
                      </span>
                    ))}
                    {g.sections.length === 0 && <span className="small muted">No sections yet</span>}
                  </div>
                </td>
                <td>
                  <div className="row end">
                    {g.sections.length === 0 && <ActionButton className="btn s danger" action={deleteGrade.bind(null, g.id)} label={`Delete ${g.name}`} confirm={`Delete ${g.name}?`} done="Grade level deleted">Delete</ActionButton>}
                    <Modal className="btn s" label="Add section" aria={`Add a section to ${g.name}`} title={`Add a section to ${g.name}`} width="30rem">
                      <ActionForm action={addSection.bind(null, g.id)} success="Section added">
                        <label className="field">Section name<input name="name" required maxLength={80} /></label>
                        <FormButtons>Add section</FormButtons>
                      </ActionForm>
                    </Modal>
                  </div>
                </td>
              </tr>))}</tbody>
          </table></div>
        </section>
      ))}
    </div>
  )
}
