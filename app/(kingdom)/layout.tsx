import Link from 'next/link'
import { logout } from '@/app/actions'
import { Nav } from '@/components/nav'
import { requireTeacher } from '@/lib/auth'
import { db } from '@/lib/db'

export default async function KingdomLayout({ children }: { children: React.ReactNode }) {
  const me = await requireTeacher()
  const [{ n }] = await db()`select count(*)::int as n from attempt_answers where type = 'essay' and score is null`
  return (
    <div className="shell">
      <header className="top">
        <Link className="brand" href="/">
          <img src="/logo.jpg" alt="" width={72} height={72} />
          <span><strong>Litera Kingdom</strong><span>Read bravely, dream boldly, become a legend</span></span>
        </Link>
        <div className="who">
          <div><strong>{me.full_name}</strong><span className="num">{me.school_id}</span></div>
          <form action={logout}><button className="btn s">Sign out</button></form>
        </div>
      </header>
      <div className="meander" />
      <div className="side"><Nav essays={n} /></div>
      <main className="main">{children}</main>
    </div>
  )
}
