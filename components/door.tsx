import type { ReactNode } from 'react'

/** The sign-in, registration and set-up pages: the app's artwork in an arch beside a form card. */
export function Door({ title, intro, footer, children, wide }: {
  title: string; intro: ReactNode; footer?: ReactNode; children: ReactNode; wide?: boolean
}) {
  return (
    <div className={`door${wide ? ' wide' : ''}`}>
      <div className="door-art">
        <div className="arch"><img src="/cover.jpg" alt="" width={1024} height={1024} /></div>
        <div>
          <p className="door-name">Litera Kingdom</p>
          <p className="door-line">Read bravely, dream boldly, become a legend</p>
        </div>
      </div>
      <main className="door-card">
        <header>
          <h1>{title}</h1>
          <p className="muted">{intro}</p>
        </header>
        {children}
        {footer && <p className="door-foot">{footer}</p>}
      </main>
    </div>
  )
}
