import type { Metadata } from 'next'
import Link from 'next/link'
import { register } from '@/app/actions'
import { SectionOptions } from '@/components/admin-forms'
import { Door } from '@/components/door'
import { ActionForm, PasswordField } from '@/components/ui'
import { AVATARS, listGrades } from '@/lib/students'

export const metadata: Metadata = { title: 'Student registration' }
export const dynamic = 'force-dynamic'

export default async function Register() {
  const grades = await listGrades()
  const ready = grades.some((g) => g.sections.length)
  return (
    <Door wide title="Join the kingdom" intro="Students, make your account here. You only do this once."
      footer={<>Are you a teacher? <Link href="/login">Sign in here</Link></>}>
      {!ready ? <p className="note warn">Registration is not open yet. Your teacher needs to add your section first.</p> : (
        <ActionForm action={register} success="You are registered. Open the Litera Kingdom app and sign in with your school ID." clear>
          <div className="fields">
            <label className="field">Full name<input name="full_name" autoComplete="name" required /></label>
            <label className="field">School ID<input name="school_id" autoComplete="username" required /><span className="hint">This is your username</span></label>
            <label className="field">Grade level and section<select name="section_id" required defaultValue=""><option value="" disabled>Choose your section</option><SectionOptions grades={grades} /></select></label>
            <PasswordField label="Password" hint="At least 8 characters" isNew />
          </div>
          <fieldset><legend>Choose your avatar</legend>
            <div className="avatars">{AVATARS.map((a, i) => (
              <label key={a}><input className="sr" type="radio" name="avatar_url" value={a} defaultChecked={i === 0} /><img src={a} alt={a.slice(9, -4)} /></label>))}</div>
          </fieldset>
          <button className="btn primary block">Create my account</button>
        </ActionForm>
      )}
    </Door>
  )
}
