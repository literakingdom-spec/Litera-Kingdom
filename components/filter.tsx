'use client'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import type { Grade } from '@/lib/students'

export function SectionFilter({ grades, value }: { grades: Grade[]; value: string }) {
  const router = useRouter(), path = usePathname(), params = useSearchParams()
  return (
    <label className="field no-print" style={{ maxWidth: '20rem' }}>Section
      <select value={value} onChange={(e) => {
        const next = new URLSearchParams(params)
        e.target.value ? next.set('section', e.target.value) : next.delete('section')
        router.push(`${path}?${next}`)
      }}>
        <option value="">All sections</option>
        {grades.filter((g) => g.sections.length).map((g) => (
          <optgroup key={g.id} label={g.name}>{g.sections.map((s) => <option key={s.id} value={s.id}>{g.name}, {s.name}</option>)}</optgroup>
        ))}
      </select>
    </label>
  )
}
