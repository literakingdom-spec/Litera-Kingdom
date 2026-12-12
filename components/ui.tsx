'use client'

import { useId, useRef, useState, useTransition, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { imageUploadTicket, type Result } from '@/app/actions'
import { ask, problem, toast, useDialog } from './modal'

/** Runs an action once at a time and keeps its error message, or hands it to `onError`. */
export function useRun(onError?: (message: string) => void) {
  const [pending, start] = useTransition()
  const [error, keep] = useState('')
  const setError = (message: string) => { if (message && onError) onError(message); else keep(message) }
  const router = useRouter()
  const run = (action: () => Promise<Result | void>, after?: () => void) => start(async () => {
    setError('')
    try {
      const result = await action()
      if (result && !result.ok) return setError(result.error)
      router.refresh()
      after?.()
    } catch (e) {
      if ((e as { digest?: string })?.digest?.startsWith('NEXT_')) throw e // redirect
      setError('That did not go through. Check your connection and try again.')
    }
  })
  return { pending, error, run, setError }
}

export function ActionButton({ action, confirm, yes, done, children, className = 'btn s', label }: {
  action: () => Promise<Result | void>; confirm?: string; yes?: string; done?: string; children: ReactNode; className?: string; label?: string
}) {
  const { pending, run } = useRun(problem)
  return (
    <button type="button" className={className} disabled={pending} aria-label={label} title={label}
      onClick={async () => {
        if (!confirm || await ask(confirm, yes ?? String(children), className.includes('danger'))) run(action, () => { if (done) toast(done) })
      }}>
      {children}
    </button>
  )
}

/** A form whose action returns a Result. Fields clear only after success, and only with `clear`. */
export function ActionForm({ action, children, className = 'stack-s', success, clear }: {
  action: (prev: Result | null, form: FormData) => Promise<Result>; children: ReactNode
  className?: string; success?: string; clear?: boolean
}) {
  const [state, setState] = useState<Result | null>(null)
  const ref = useRef<HTMLFormElement>(null)
  const [pending, start] = useTransition()
  const dialog = useDialog()
  return (
    <form ref={ref} className={className} onSubmit={(e) => {
      e.preventDefault() // keeps what was typed when the server says no
      const form = new FormData(e.currentTarget)
      start(async () => {
        const result = await action(null, form)
        if (result?.ok && dialog) return dialog.done(success)
        setState(result)
        if (result?.ok && clear) ref.current?.reset()
      })
    }}>
      {state && !state.ok && <p className="note bad" role="alert">{state.error}</p>}
      <fieldset disabled={pending} className={className}>{children}</fieldset>
      {state?.ok && success && <p className="note good" role="status">{success}</p>}
    </form>
  )
}

/** A password box with a button that shows what was typed. */
export function PasswordField({ label, name = 'password', hint, isNew }: { label: string; name?: string; hint?: string; isNew?: boolean }) {
  const [shown, setShown] = useState(false)
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="secret">
        <input id={id} name={name} type={shown ? 'text' : 'password'} autoComplete={isNew ? 'new-password' : 'current-password'}
          autoCapitalize="none" spellCheck={false} minLength={isNew ? 8 : undefined} required aria-describedby={hint && `${id}-hint`} />
        <button type="button" aria-label="Show password" aria-pressed={shown} title={shown ? 'Hide password' : 'Show password'} onClick={() => setShown(!shown)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />{shown && <path d="M4 20 20 4" />}
          </svg>
        </button>
      </div>
      {hint && <span className="hint" id={`${id}-hint`}>{hint}</span>}
    </div>
  )
}

export function PrintButton() {
  return <button type="button" className="btn" onClick={() => window.print()}>Print or save as PDF</button>
}

/** Picks an image, sends it straight to Cloudinary, and hands back its address. */
export function ImageField({ value, onChange, label, fallback, preview = true }: {
  value: string; onChange: (url: string) => void; label: string; fallback?: string; preview?: boolean
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [manual, setManual] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  async function upload(file: File) {
    setError('')
    if (file.size > 10 * 1024 * 1024) return setError('Choose an image smaller than 10 MB.')
    setBusy(true)
    try {
      const ticket = await imageUploadTicket()
      if (!ticket) { setManual(true); return setError('Uploads need the Cloudinary keys (see README). You can paste an image address for now.') }
      const body = new FormData()
      for (const [k, v] of Object.entries(ticket.fields)) body.set(k, v)
      body.set('file', file)
      const response = await fetch(ticket.url, { method: 'POST', body })
      const json = await response.json()
      if (!response.ok) throw new Error(json?.error?.message)
      onChange(json.secure_url)
    } catch (e) {
      setError(`The image did not upload. ${(e as Error).message ?? ''}`)
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }
  const shown = value || fallback
  return (
    <div className="field">
      {label && <span className="label">{label}</span>}
      <div className="row">
        {preview && shown && <img className="thumb" src={shown} alt="" />}
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <button type="button" className="btn s" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}
        </button>
        {value && <button type="button" className="btn s" onClick={() => onChange('')}>Remove</button>}
      </div>
      {manual && <input type="url" aria-label="Image address" placeholder="https://" defaultValue={value} onBlur={(e) => e.target.value !== value && onChange(e.target.value)} />}
      {error && <p className="note bad small" role="alert">{error}</p>}
    </div>
  )
}
