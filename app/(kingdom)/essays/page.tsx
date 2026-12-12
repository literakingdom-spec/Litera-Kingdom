import type { Metadata } from 'next'
import Link from 'next/link'
import { scoreEssay } from '@/app/actions'
import { Head, when } from '@/components/bits'
import { ActionForm } from '@/components/ui'
import { requireTeacher } from '@/lib/auth'
import { db } from '@/lib/db'

export const metadata: Metadata = { title: 'Essays to score' }

export default async function Essays({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requireTeacher()
  const scored = (await searchParams).show === 'scored'
  const sql = db()
  const essays = await sql`
    select w.attempt_id, w.question_id, w.prompt, w.response, w.score, w.max_score, w.feedback, a.completed_at,
      u.id as student_id, u.full_name, sp.section, sp.grade, p.title as passage, z.name as attraction, s.title as story,
      q.data->>'rubric' as rubric
    from attempt_answers w join attempts a on a.id = w.attempt_id join users u on u.id = a.student_id
    join student_profiles sp on sp.id = u.id
    join passages p on p.id = a.passage_id join attractions z on z.key = p.attraction_key join stories s on s.id = p.story_id
    left join questions q on q.id = w.question_id
    where w.type = 'essay' and ${scored ? sql`w.graded_at is not null` : sql`w.score is null`}
    order by ${scored ? sql`w.graded_at desc` : sql`a.completed_at`}, w.position limit 50`
  return (
    <div className="stack">
      <Head title={scored ? 'Scored essays' : 'Essays to score'}>
        <p>{scored ? 'The 50 you scored most recently. You can change a score here.' : 'Oldest first. Students see your score and feedback the next time they sync.'}</p>
        <Link className="btn" href={scored ? '/essays' : '/essays?show=scored'}>{scored ? 'Show waiting essays' : 'Show scored essays'}</Link>
      </Head>
      {essays.length === 0 && <p className="panel">{scored ? 'You have not scored any essays yet.' : 'Nothing is waiting. New essays appear here when students sync.'}</p>}
      {essays.map((x) => {
        const text = String(x.response ?? '')
        return (
          <article className="panel stack-s" key={x.attempt_id + x.question_id}>
            <div className="between">
              <div><h2><Link href={`/students/${x.student_id}`}>{x.full_name}</Link></h2><p className="small muted">{x.grade}, {x.section} · {when(x.completed_at)}</p></div>
              <p className="small muted">{x.story} · {x.attraction}</p>
            </div>
            <p><strong>{x.prompt}</strong></p>
            <div className="response">{text}</div>
            <p className="small muted num">{text.trim().split(/\s+/).length} words</p>
            {x.rubric && <p className="small"><strong>Rubric:</strong> {x.rubric}</p>}
            <ActionForm action={scoreEssay.bind(null, x.attempt_id, x.question_id)} success="Score saved.">
              <div className="row" style={{ alignItems: 'end' }}>
                <label className="field" style={{ width: '9rem' }}>Score out of {x.max_score}
                  <input type="number" name="score" min={0} max={x.max_score} step="0.5" required defaultValue={x.score ?? ''} /></label>
                <label className="field grow">Feedback for the student
                  <input name="feedback" defaultValue={x.feedback ?? ''} /></label>
                <button className="btn primary">Save score</button>
              </div>
            </ActionForm>
          </article>
        )
      })}
    </div>
  )
}
