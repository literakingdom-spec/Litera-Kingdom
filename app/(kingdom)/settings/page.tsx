import type { Metadata } from 'next'
import { changeMyPassword, createTeacher, removeTeacher, saveScoring } from '@/app/actions'
import { RankForm } from '@/components/admin-forms'
import { BookNumber, Head } from '@/components/bits'
import { AttractionForm } from '@/components/content-forms'
import { FormButtons, Modal } from '@/components/modal'
import { ActionButton, ActionForm, PasswordField } from '@/components/ui'
import { requireTeacher } from '@/lib/auth'
import { getAttractions, getSettings } from '@/lib/content'
import { db } from '@/lib/db'

export const metadata: Metadata = { title: 'Game settings' }

export default async function Settings() {
  const me = await requireTeacher()
  const sql = db()
  const [s, zones, ranks, teachers] = await Promise.all([
    getSettings(), getAttractions(),
    sql<{ number: number; title: string; min_stars: number; image_url: string | null }[]>`select number, title, min_stars, image_url from ranks order by number`,
    sql`select id, full_name, school_id from users where role = 'teacher' order by full_name`,
  ])
  const rules: [keyof typeof s, string, string][] = [
    ['pass_percent', 'Passing score (%)', 'Opens the next level and earns a star'],
    ['retry_percent', 'Retry score (%)', 'From here up to passing: try again. Below: guided feedback, then repeat'],
    ['coins_per_level', 'Coins for clearing a level', 'Given once for each level'],
    ['perfect_bonus', 'Bonus coins for a perfect score', '0 turns this off'],
    ['stars_per_book', 'Stars for each new book number', 'Only at the highest rank'],
  ]
  return (
    <div className="stack">
      <Head title="Game settings"><p>Changes reach phones the next time they go online. Rewards students already have are never taken back.</p></Head>
      <section className="panel stack-s">
        <div className="between">
          <h2>Scores and rewards</h2>
          <Modal className="btn s" label="Edit scores and rewards" title="Edit scores and rewards">
            <ActionForm action={saveScoring} success="Scores and rewards saved">
              {rules.map(([name, label, hint]) => (
                <label className="field" key={name}>{label}<input type="number" name={name} min={0} required defaultValue={s[name]} /><span className="hint">{hint}</span></label>
              ))}
              <FormButtons>Save</FormButtons>
            </ActionForm>
          </Modal>
        </div>
        <div className="scroll"><table><tbody>{rules.map(([name, label, hint]) => (
          <tr key={name}><td><strong>{label}</strong><div className="small muted">{hint}</div></td><td className="r"><strong>{s[name]}</strong></td></tr>))}</tbody></table></div>
      </section>
      <section className="panel stack-s">
        <div className="between">
          <h2>Ranks</h2>
          <Modal className="btn s" label="Edit ranks" title="Edit ranks" width="48rem"><RankForm ranks={[...ranks]} /></Modal>
        </div>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <p>A student’s title badge rises with their stars. The highest rank never ends: it carries a book whose number goes up by one for every {s.stars_per_book} stars.</p>
          <BookNumber n={7} big />
        </div>
        <ul className="badges">{ranks.map((r) => (
          <li key={r.number}><img src={r.image_url ?? `/ranks/${r.number}.svg`} alt="" /><strong>{r.title}</strong><span className="muted">{r.min_stars} {r.min_stars === 1 ? 'star' : 'stars'}</span></li>))}</ul>
      </section>
      <section className="stack-s">
        <h2>Attractions</h2>
        <div className="six">{zones.map((z) => (
          <div className="zone" key={z.key}>
            <img src={z.image_url ?? `/attractions/${z.key}.svg`} alt="" />
            <div>
              <h3>{z.number}. {z.name}</h3>
              <p className="small muted">{z.unlock_stars ? `Opens at ${z.unlock_stars} ${z.unlock_stars === 1 ? 'star' : 'stars'}` : 'Open from the start'}</p>
              <p className="small">{z.instructions}</p>
              <p><Modal className="btn s" label="Edit" aria={`Edit ${z.name}`} title={`Edit ${z.name}`}>
                <AttractionForm zone={{ key: z.key, instructions: z.instructions, image_url: z.image_url ?? '', unlock_stars: z.unlock_stars }} />
              </Modal></p>
            </div>
          </div>))}</div>
      </section>
      <div className="cols">
        <section className="panel stack-s">
          <div className="between">
            <h2>Teachers</h2>
            <Modal className="btn s" label="Add teacher" title="Add a teacher">
              <ActionForm action={createTeacher} success="Teacher added">
                <label className="field">Full name<input name="full_name" required /></label>
                <label className="field">School ID<input name="school_id" required /></label>
                <label className="field">First password<input name="password" type="text" autoComplete="off" minLength={8} required /><span className="hint">At least 8 characters</span></label>
                <FormButtons>Add teacher</FormButtons>
              </ActionForm>
            </Modal>
          </div>
          <ul className="stack-s">{teachers.map((t) => (
            <li className="between" key={t.id}><span><strong>{t.full_name}</strong> <span className="muted num small">{t.school_id}</span></span>
              {t.id === me.id ? <span className="small muted">You</span> : <ActionButton className="btn s danger" action={removeTeacher.bind(null, t.id)} confirm={`Remove ${t.full_name}? They will no longer be able to sign in.`} done="Teacher removed">Remove</ActionButton>}</li>))}</ul>
        </section>
        <section className="panel stack-s">
          <div className="between">
            <h2>My password</h2>
            <Modal className="btn s" label="Change password" title="Change my password">
              <ActionForm action={changeMyPassword} success="Your password is changed">
                <PasswordField label="Current password" name="current" />
                <PasswordField label="New password" hint="At least 8 characters" isNew />
                <FormButtons>Change password</FormButtons>
              </ActionForm>
            </Modal>
          </div>
          <p className="muted">You are signed in as {me.full_name}, {me.school_id}. Changing your password signs you out everywhere else.</p>
        </section>
      </div>
    </div>
  )
}
