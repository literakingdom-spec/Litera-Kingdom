import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { setup } from '@/app/actions'
import { Door } from '@/components/door'
import { ActionForm, PasswordField } from '@/components/ui'
import { db } from '@/lib/db'

export const metadata: Metadata = { title: 'Set up' }
export const dynamic = 'force-dynamic'

export default async function Setup() {
  const [teacher] = await db()`select 1 from users where role = 'teacher' limit 1`
  if (teacher) redirect('/login')
  return (
    <Door title="Open the kingdom" intro="Create the first teacher account. This page closes once it exists.">
      <ActionForm action={setup}>
        <label className="field">Setup code<input name="code" type="password" autoComplete="off" required /><span className="hint">The SETUP_CODE from your Vercel environment variables</span></label>
        <label className="field">Full name<input name="full_name" autoComplete="name" required /></label>
        <label className="field">School ID<input name="school_id" autoComplete="username" required /><span className="hint">You will sign in with this</span></label>
        <PasswordField label="Password" hint="At least 8 characters" isNew />
        <button className="btn primary block">Create account</button>
      </ActionForm>
    </Door>
  )
}
