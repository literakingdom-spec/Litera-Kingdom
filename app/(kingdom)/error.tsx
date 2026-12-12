'use client'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="panel stack-s">
      <h1>This page did not load</h1>
      <p>The database may be unreachable. Check your connection, then try again.</p>
      <div><button className="btn primary" onClick={reset}>Try again</button></div>
    </div>
  )
}
