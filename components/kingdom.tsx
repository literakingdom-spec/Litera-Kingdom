'use client'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

// Where each building's door stands on island.svg and on the tall island for phones: left, top and width in percent.
const PLACE: Record<string, [number, number, number, number, number, number]> = {
  'plot-twist-coaster': [21, 35.5, 27, 27, 25, 47], 'story-castle': [50, 33, 30, 73, 25, 47], 'mystery-manor': [79.5, 35.5, 27, 27, 51, 47],
  'poetry-carousel': [23.5, 67.5, 28, 73, 51, 47], 'drama-theater': [49.5, 69, 29, 27, 77, 47], 'treasure-island': [77, 66, 27, 73, 77, 47],
}

/** The 2.5D park. The title sits on a cloud above it, and each building opens its attraction. */
export function Kingdom({ attractions, children }: { attractions: { key: string; name: string }[]; children: ReactNode }) {
  const sky = useRef<HTMLElement>(null)
  const [still, setStill] = useState(false)
  useEffect(() => {
    const saved = localStorage.getItem('lk-still')
    if (saved ? saved === '1' : matchMedia('(prefers-reduced-motion: reduce)').matches) setStill(true)
  }, [])
  // Near things follow the mouse a little more than far things.
  useEffect(() => {
    const el = sky.current
    if (!el || still || !matchMedia('(hover: hover)').matches) return
    let frame = 0
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = el.getBoundingClientRect()
        el.style.setProperty('--px', String(((e.clientX - box.left) / box.width - 0.5) * 2))
        el.style.setProperty('--py', String(((e.clientY - box.top) / box.height - 0.5) * 2))
      })
    }
    const rest = () => { cancelAnimationFrame(frame); el.style.setProperty('--px', '0'); el.style.setProperty('--py', '0') }
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', rest)
    return () => { rest(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', rest) }
  }, [still])
  const toggle = () => { setStill(!still); localStorage.setItem('lk-still', still ? '0' : '1') }
  const src = (name: string) => `/kingdom/${name}.svg${still ? '#still' : ''}`
  return (
    <section className={`sky${still ? ' still' : ''}`} ref={sky}>
      {[1, 2, 3, 4, 5].map((n) => <img key={n} className={`cloud c${n}`} src="/kingdom/cloud.svg" alt="" />)}
      <header className="cloud-title">{children}</header>
      <div className="isle">
        <picture>
          <source media="(max-width: 700px)" srcSet={src('island-tall')} />
          <img className="land" src={src('island')} alt="" width={1200} height={790} />
        </picture>
        {attractions.filter((a) => PLACE[a.key]).map((a) => {
          const [x, y, w, tx, ty, tw] = PLACE[a.key]
          return (
            <Link key={a.key} className={y > 50 ? 'near' : undefined} href={`/stories?attraction=${a.key}`}
              style={{ '--x': `${x}%`, '--y': `${y}%`, '--w': `${w}%`, '--tx': `${tx}%`, '--ty': `${ty}%`, '--tw': `${tw}%` } as CSSProperties}>
              <img src={src(a.key)} alt="" width={456} height={322} /><span>{a.name}</span>
            </Link>
          )
        })}
      </div>
      <button type="button" className="btn s motion no-print" onClick={toggle}>{still ? 'Play animation' : 'Pause animation'}</button>
    </section>
  )
}
