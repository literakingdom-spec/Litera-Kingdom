import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Head } from '@/components/bits'
import { PassageForm } from '@/components/content-forms'
import { Modal } from '@/components/modal'
import { Questions } from '@/components/questions'
import { requireTeacher } from '@/lib/auth'
import { getAttractions } from '@/lib/content'
import { db } from '@/lib/db'
import { isUuid } from '@/lib/progress'
import type { Question } from '@/lib/questions'

export default async function Passage({ params }: { params: Promise<{ id: string; attraction: string }> }) {
  await requireTeacher()
  const { id, attraction } = await params
  if (!isUuid(id)) notFound()
  const sql = db()
  const attractions = await getAttractions()
  const zone = attractions.find((a) => a.key === attraction)
  const [p] = await sql`select p.*, s.title as story from passages p join stories s on s.id = p.story_id
                        where p.story_id = ${id} and p.attraction_key = ${attraction}`
  if (!zone || !p) notFound()
  const questions = await sql<Question[]>`select id, type, prompt, image_url, data, points, explanation, hint, position
    from questions where passage_id = ${p.id} order by position, id`
  return (
    <div className="stack">
      <Head title={zone.name} back={[`/stories/${id}`, p.story]}>
        <p>{zone.focus}. {zone.essays ? 'This attraction is for essays, which you score yourself.' : 'These questions are scored automatically.'}</p>
      </Head>
      <nav className="seg no-print" aria-label="Passages in this story">
        {attractions.map((a) => (
          <Link key={a.key} className={`btn s ${a.key === zone.key ? 'primary' : ''}`} aria-current={a.key === zone.key ? 'page' : undefined}
            href={`/stories/${id}/${a.key}`}>{a.name}</Link>
        ))}
      </nav>
      <section className="panel stack-s">
        <div className="between">
          <h2>{p.title || 'Reading passage'}</h2>
          <div className="row">
            <span className="tag">{{ easy: 'Easy', medium: 'Medium', hard: 'Hard' }[p.difficulty as string]}</span>
            <Modal key={p.id} className={p.body ? 'btn s' : 'btn primary'} label={p.body ? 'Edit passage' : 'Add passage'} title={`${zone.name} passage`} width="56rem">
              <PassageForm passage={{ id: p.id, title: p.title, body: p.body, image_url: p.image_url ?? '', difficulty: p.difficulty }} />
            </Modal>
          </div>
        </div>
        {p.image_url && <img className="thumb" src={p.image_url} alt="" />}
        {p.body ? <div className="passage">{p.body}</div> : <p className="muted">No passage yet. Add the short text that the questions below are about.</p>}
      </section>
      <section className="panel stack-s">
        <Questions key={p.id} target={{ passage_id: p.id }} questions={[...questions]} essays={zone.essays} />
      </section>
    </div>
  )
}
