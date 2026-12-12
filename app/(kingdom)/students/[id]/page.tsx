import { notFound } from 'next/navigation'
import { deleteStudent, resetStudentPassword } from '@/app/actions'
import { BookNumber, Head, LevelProgress, Meter, percent, when } from '@/components/bits'
import { StudentForm } from '@/components/admin-forms'
import { FormButtons, Modal } from '@/components/modal'
import { ActionButton, ActionForm, PrintButton } from '@/components/ui'
import { requireTeacher } from '@/lib/auth'
import { getAttractions, getSettings } from '@/lib/content'
import { db } from '@/lib/db'
import { isUuid, studentProfile, studentProgress } from '@/lib/progress'
import { outcomeFor } from '@/lib/questions'
import { listGrades } from '@/lib/students'

const OUTCOME = { pass: ['good', 'Passed'], retry: ['warn', 'Retry'], repeat: ['bad', 'Repeat with guidance'], pending_review: ['warn', 'Essay waiting for you'] } as const

export default async function Student({ params }: { params: Promise<{ id: string }> }) {
  await requireTeacher()
  const { id } = await params
  if (!isUuid(id)) notFound()
  const sql = db()
  const p = await studentProfile(id, '')
  if (!p) notFound()
  const [progress, zones, grades, settings, [account], attempts, path] = await Promise.all([
    studentProgress(id, ''), getAttractions(), listGrades(), getSettings(),
    sql`select is_active, created_at, last_seen_at from users where id = ${id}`,
    sql`select a.id, a.percent, a.score, a.max_score, a.status, a.completed_at, a.assessment_id,
          coalesce(t.title, s.title) as title, coalesce(z.name, initcap(t.kind)) as place
        from attempts a left join assessments t on t.id = a.assessment_id left join passages x on x.id = a.passage_id
        left join stories s on s.id = x.story_id left join attractions z on z.key = x.attraction_key
        where a.student_id = ${id} order by a.completed_at desc limit 40`,
    sql`select * from student_levels where student_id = ${id} order by level`,
  ])
  const earned = new Set(p.badges.map((b: any) => b.key))
  const badges = [...zones.map((z) => [z.key, z.badge_name]), ['literature-champion', 'Literature Champion']]
  const levels = Math.max(0, ...progress.map((z) => z.levels.length))
  return (
    <div className="stack">
      <Head title="Student profile" back={['/students', 'Students']}>{null}
        <>
          <PrintButton />
          <Modal label="Reset password" title={`Reset password for ${p.full_name}`}>
            <ActionForm action={resetStudentPassword.bind(null, id)} success="Password changed. Give it to the student in person.">
              <p className="small muted">This signs the student out of every phone. Work not yet synced stays on the phone.</p>
              <label className="field">New password<input name="password" type="text" autoComplete="off" minLength={8} required /><span className="hint">At least 8 characters</span></label>
              <FormButtons>Reset password</FormButtons>
            </ActionForm>
          </Modal>
          <Modal className="btn primary" label="Edit account" title="Edit student account">
            <StudentForm grades={grades} student={{ id, full_name: p.full_name, school_id: p.school_id, section_id: p.section_id, is_active: account.is_active }} />
          </Modal>
        </>
      </Head>
      <section className="panel profile">
        <img className="avatar" src={p.avatar_url ?? '/avatars/athena.svg'} alt="" />
        <div className="stack-s" style={{ gap: '.4rem' }}>
          <h2 style={{ fontSize: '1.7rem' }}>{p.full_name}</h2>
          <p className="muted">School ID <span className="num">{p.school_id}</span><br />{p.grade}, {p.section}</p>
          <p><strong>{p.stars}</strong> {p.stars === 1 ? 'star' : 'stars'} · <strong>{p.coins}</strong> coins · <strong>{p.badges.length}</strong> {p.badges.length === 1 ? 'badge' : 'badges'}</p>
          <LevelProgress at={p.progress} />
          <p className="small muted">Registered {when(account.created_at)}. Last online {when(account.last_seen_at)}.</p>
        </div>
        <div className="rankcard">
          <div className="pics"><img src={p.rank.badge_url!} alt="" />{p.rank.book_number && <BookNumber n={p.rank.book_number} big />}</div>
          <h3>{p.rank.title}{p.rank.book_number && `, Book ${p.rank.book_number}`}</h3>
          <p className="small muted">{p.rank.motto}</p>
          <p className="small">{p.rank.next_rank_stars !== null
            ? `${p.rank.next_rank_stars - p.stars} more ${p.rank.next_rank_stars - p.stars === 1 ? 'star' : 'stars'} to the next rank`
            : `The book number rises every ${settings.stars_per_book} stars`}</p>
        </div>
      </section>
      <section className="panel stack-s">
        <h2>Level progress</h2>
        {path.length === 0 ? <p className="muted">No stories are published for this grade level yet.</p> : (
          <ol className="path">{path.map((l) => {
            const now = l.level === p.progress.current_level && !l.completed
            return (
              <li key={l.story_id} className={now ? 'now' : l.completed ? 'done' : ''} aria-current={now ? 'step' : undefined}>
                <img src={l.cover_url ?? '/kingdom-map.svg'} alt="" />
                <div>
                  <p className="small muted">Level {l.level}</p>
                  <h3>{l.title}</h3>
                  <Meter value={l.cleared} max={l.total} label={`${l.cleared} of ${l.total} attractions cleared`} />
                  <span className={`tag ${l.completed ? 'good' : now ? 'warn' : ''}`}>{l.completed ? 'Completed' : now ? 'Current level' : 'Not reached yet'}</span>
                </div>
              </li>)
          })}</ol>
        )}
      </section>
      <section className="panel stack-s">
        <h2>Achievement badges</h2>
        <ul className="badges">{badges.map(([key, name]) => (
          <li key={key} className={earned.has(key) ? '' : 'off'}><img src={`/badges/${key}.svg`} alt="" />{name}<span className="sr">{earned.has(key) ? ', earned' : ', not earned yet'}</span></li>))}</ul>
      </section>
      <section className="panel stack-s">
        <h2>Best score on each level</h2>
        {levels === 0 ? <p className="muted">No stories are published for this grade level yet.</p> : (
          <div className="scroll"><table className="cards">
            <thead><tr><th>Attraction</th>{Array.from({ length: levels }, (_, i) => <th key={i}>Level {i + 1}</th>)}</tr></thead>
            <tbody>{progress.map((z) => (
              <tr key={z.key}><td><strong>{z.name}</strong></td>{z.levels.map((l, i) => {
                const state = l.passed ? 'good' : l.pending_review ? 'warn' : l.best_percent === null ? '' : outcomeFor(l.best_percent, settings) === 'retry' ? 'warn' : 'bad'
                return <td key={l.passage_id} data-label={`Level ${i + 1}`} title={l.story_title}><span className={`tag ${state}`}>
                  {l.best_percent !== null ? percent(l.best_percent) : l.pending_review ? 'Waiting for score' : l.unlocked ? 'Not started' : 'Locked'}{l.passed && ' ★'}</span></td>
              })}</tr>))}</tbody>
          </table></div>
        )}
      </section>
      <section className="panel stack-s">
        <h2>Recent activity</h2>
        {attempts.length === 0 ? <p className="muted">Nothing has been synced from this student’s phone yet.</p> : (
          <div className="scroll"><table className="cards">
            <thead><tr><th>Activity</th><th>Completed</th><th className="r">Score</th><th className="r">Percent</th><th>Result</th></tr></thead>
            <tbody>{attempts.map((a) => {
              const [tone, label] = a.assessment_id ? ['', 'Test'] : OUTCOME[outcomeFor(a.percent, settings)]
              return <tr key={a.id}><td><strong>{a.place}</strong><div className="small muted">{a.title}</div></td><td className="small" data-label="Completed">{when(a.completed_at)}</td>
                <td className="r" data-label="Score">{a.score} / {a.max_score}</td><td className="r" data-label="Percent">{percent(a.percent)}</td><td data-label="Result"><span className={`tag ${tone}`}>{label}</span></td></tr>
            })}</tbody>
          </table></div>
        )}
      </section>
      <section className="panel between no-print">
        <div>
          <h2>Delete student</h2>
          <p className="small muted">Removes the profile and every score, for good. To keep the record, edit the account and turn off sign-in instead.</p>
        </div>
        <ActionButton className="btn danger" action={deleteStudent.bind(null, id)} confirm={`Delete ${p.full_name} and every score for good?`}>Delete student</ActionButton>
      </section>
    </div>
  )
}
