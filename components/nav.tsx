'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const icon = (d: string) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
const GROUPS: [string, [string, string, string][]][] = [
  ['', [
    ['/', 'Kingdom map', 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14'],
  ]],
  ['Lessons', [
    ['/stories', 'Stories', 'M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2Zm0 0v14'],
    ['/tests', 'Pretest & posttest', 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3'],
  ]],
  ['Class', [
    ['/essays', 'Essays to score', 'M4 20l1-5L16 4l4 4L9 19l-5 1ZM13 7l4 4'],
    ['/students', 'Students', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10c0-4 3-7 7-7s7 3 7 7M16 4a4 4 0 0 1 0 7m2 4c2.5 1 4 3 4 6'],
    ['/classes', 'Grades & sections', 'M3 9l9-6 9 6M4 9h16M6 9v9m4-9v9m4-9v9m4-9v9M3 21h18'],
    ['/reports', 'Reports', 'M4 20V4m0 16h16M8 16v-5m4 5V7m4 9v-3'],
  ]],
  ['Game', [
    ['/settings', 'Game settings', 'M4 7h10m4 0h2M4 17h2m4 0h10M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z'],
  ]],
]

/** The arches from the app's Welcome screen. */
const Arches = () => (
  <svg className="arches" viewBox="0 0 220 104" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M4 102h212M20 102V58a22 22 0 0 1 44 0v44M156 102V58a22 22 0 0 1 44 0v44M82 102V38a28 28 0 0 1 56 0v64M97 102V66a13 13 0 0 1 26 0v36" />
    <path d="m110 42 2.400 6.600 6.600 2.400-6.600 2.400-2.400 6.600-2.400-6.600-6.600-2.400 6.600-2.400Z" fill="currentColor" stroke="none" transform="translate(0 -14)" />
  </svg>
)

export function Nav({ essays }: { essays: number }) {
  const path = usePathname()
  const [open, setOpen] = useState(false) // phones only: wide screens always show the menu
  const here = (href: string) => (href === '/' ? path === '/' : path.startsWith(href))
  const current = GROUPS.flatMap(([, items]) => items).find(([href]) => here(href))
  return (
    <div className="menu" onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}>
      <button type="button" className="menu-button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {icon(open ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16')}
        <span>{open ? 'Close menu' : 'Menu'}</span>
        {!open && essays > 0 && <span className="count" aria-label={`${essays} essays to score`}>{essays}</span>}
        {!open && current && <strong>{current[1]}</strong>}
      </button>
      <nav id="menu" className={`nav${open ? ' open' : ''}`} aria-label="Dashboard">
        {GROUPS.map(([title, items]) => (
          <div className="group" key={title} role="group" aria-label={title || 'Home'}>
            {title && <span className="title" aria-hidden="true">{title}</span>}
            {items.map(([href, label, d]) => (
              <Link key={href} href={href} aria-current={here(href) ? 'page' : undefined} onClick={() => setOpen(false)}>
                {icon(d)}{label}{href === '/essays' && essays > 0 && <span className="count">{essays}</span>}
              </Link>
            ))}
          </div>
        ))}
        <Arches />
      </nav>
    </div>
  )
}
