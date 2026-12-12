import Link from 'next/link'

export default function NotFound() {
  return <div className="panel stack-s"><h1>Lost in the Labyrinth</h1><p>This page does not exist, or it was deleted.</p><p><Link href="/">Back to the kingdom map</Link></p></div>
}
