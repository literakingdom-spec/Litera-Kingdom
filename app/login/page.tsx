import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { login } from '@/app/actions'
import { Door } from '@/components/door'
import { ActionForm, PasswordField } from '@/components/ui'
import { currentTeacher } from '@/lib/auth'
import { db } from '@/lib/db'

export const metadata: Metadata = { title: 'Sign in' }

export default async function Login() {
  if (await currentTeacher()) redirect('/')
  const [teacher] = await db()`select 1 from users where role = 'teacher' limit 1`
  if (!teacher) redirect('/setup')
  return (
    <Door title="Welcome back" intro="Teachers, sign in to manage stories, questions and scores."
      footer={<>Are you a student? <Link href="/register">Register here</Link>, then sign in on the app.</>}>
      <ActionForm action={login}>
        <label className="field">School ID<input name="school_id" autoComplete="username" required autoFocus /></label>
        <PasswordField label="Password" />
        <button className="btn primary block">Sign in</button>
      </ActionForm>
    </Door>
  )
}
