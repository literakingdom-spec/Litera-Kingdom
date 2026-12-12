'use client'

import { useState } from 'react'
import { saveRanks, updateStudent } from '@/app/actions'
import type { Grade } from '@/lib/students'
import { FormButtons, useDialog } from './modal'
import { useRun } from './ui'

export const SectionOptions = ({ grades }: { grades: Grade[] }) => (
  <>{grades.filter((g) => g.sections.length).map((g) => (
    <optgroup key={g.id} label={g.name}>{g.sections.map((s) => <option key={s.id} value={s.id}>{g.name}, {s.name}</option>)}</optgroup>
  ))}</>
)

export function StudentForm({ student, grades }: {
  student: { id: string; full_name: string; school_id: string; section_id: string; is_active: boolean }; grades: Grade[]
}) {
  const [v, setV] = useState(student)
  const dialog = useDialog()
  const { pending, error, run } = useRun()
  const set = (patch: Partial<typeof v>) => { setV({ ...v, ...patch }) }
  return (
    <form className="stack-s" onSubmit={(e) => { e.preventDefault(); run(() => updateStudent(v.id, v), () => dialog?.done('Account saved')) }}>
      <label className="field">Full name<input required value={v.full_name} onChange={(e) => set({ full_name: e.target.value })} /></label>
      <label className="field">School ID<input required value={v.school_id} onChange={(e) => set({ school_id: e.target.value })} /></label>
      <label className="field">Section<select value={v.section_id} onChange={(e) => set({ section_id: e.target.value })}><SectionOptions grades={grades} /></select></label>
      <label className="row"><input type="checkbox" checked={v.is_active} onChange={(e) => set({ is_active: e.target.checked })} />Account can sign in</label>
      {error && <p className="note bad" role="alert">{error}</p>}
      <FormButtons disabled={pending}>Save account</FormButtons>
    </form>
  )
}

type RankRow = { number: number; title: string; min_stars: number; image_url: string | null }
export function RankForm({ ranks }: { ranks: RankRow[] }) {
  const [rows, setRows] = useState(ranks)
  const dialog = useDialog()
  const { pending, error, run } = useRun()
  const set = (i: number, patch: Partial<RankRow>) => { setRows(rows.map((r, n) => (n === i ? { ...r, ...patch } : r))) }
  return (
    <form className="stack-s" onSubmit={(e) => { e.preventDefault(); run(() => saveRanks(rows), () => dialog?.done('Ranks saved')) }}>
      <div className="scroll"><table className="rank-edit">
        <thead><tr><th>Badge</th><th>Title</th><th>Stars needed</th></tr></thead>
        <tbody>{rows.map((r, i) => (
          <tr key={r.number}>
            <td style={{ width: '4rem' }}><img src={r.image_url ?? `/ranks/${r.number}.svg`} alt={`Rank ${r.number}`} width={52} /></td>
            <td style={{ minWidth: '8rem' }}><input aria-label={`Title of rank ${r.number}`} value={r.title} onChange={(e) => set(i, { title: e.target.value })} /></td>
            <td style={{ width: '6rem' }}><input type="number" min={0} disabled={i === 0} aria-label={`Stars for rank ${r.number}`} value={r.min_stars} onChange={(e) => set(i, { min_stars: Number(e.target.value) })} /></td>
          </tr>))}</tbody>
      </table></div>
      {error && <p className="note bad" role="alert">{error}</p>}
      <FormButtons disabled={pending}>Save ranks</FormButtons>
    </form>
  )
}
