import Link from 'next/link'
import type { ReactNode } from 'react'

export function Head({ title, children, back }: { title: ReactNode; children?: ReactNode; back?: [string, string] }) {
  const [intro, actions] = Array.isArray(children) ? children : [children, null]
  return (
    <header className="head">
      <div className="grow">
        {back && <Link className="back no-print" href={back[0]}>← {back[1]}</Link>}
        <h1>{title}</h1>
        {intro}
      </div>
      {actions && <div className="row no-print">{actions}</div>}
    </header>
  )
}

/** The number a Homeric Legend keeps raising. */
export function BookNumber({ n, big }: { n: number; big?: boolean }) {
  return (
    <span className={`bookno${big ? ' big' : ''}`} role="img" aria-label={`Book ${n}`}>
      <img src="/ranks/book.svg" alt="" /><b aria-hidden="true"><span>{n}</span></b>
    </span>
  )
}

export function Rank({ s }: { s: Record<string, any> }) {
  return (
    <span className="rank">
      <img src={s.rank_image_url ?? `/ranks/${s.rank_number}.svg`} alt="" />{s.rank_title}
      {s.rank_book && <BookNumber n={s.rank_book} />}
    </span>
  )
}

export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <span className="meter">
      <span className="rail" aria-hidden="true"><span style={{ width: `${max ? (100 * value) / max : 0}%` }} /></span>
      <span className="small">{label}</span>
    </span>
  )
}

/** "Level 2 of 3", with how much of the whole kingdom is cleared. */
export function LevelProgress({ at }: { at: Record<string, any> }) {
  if (!at.levels_total) return <span className="small muted">No levels yet</span>
  const all = at.levels_completed === at.levels_total
  return <Meter value={at.percent} max={100} label={all ? `All ${at.levels_total} levels complete` : `Level ${at.current_level} of ${at.levels_total}, ${at.percent}%`} />
}

export const percent = (n: number | null | undefined) => (n === null || n === undefined ? '–' : `${Math.round(n)}%`)
export const day = (d: Date | string | null) =>
  d ? new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', timeZone: 'Asia/Manila' }).format(new Date(d)) : 'Never'
export const when = (d: Date | string | null) =>
  d ? new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' }).format(new Date(d)) : 'Never'

export function Bars({ rows, mark, color }: {
  rows: { label: string; value: number | null; detail: string; color?: string }[]; mark?: { at: number; label: string }; color?: string
}) {
  return (
    <div className="stack-s">
      <div className="bars">
        {rows.map((r) => (
          <div className="bar" key={r.label} title={`${r.label}: ${r.detail}`}>
            <span className="small">{r.label}</span>
            <div className="track" aria-hidden="true">
              {r.value !== null && <div className="fill" style={{ width: `${r.value}%`, background: r.color ?? color }} />}
              {mark && <span className="mark" style={{ left: `${mark.at}%` }} />}
            </div>
            <span className="num small">{percent(r.value)}<span className="sr"> {r.detail}</span></span>
          </div>
        ))}
      </div>
      {mark && <p className="small muted">The dashed line marks {mark.label}, {mark.at}%.</p>}
    </div>
  )
}
