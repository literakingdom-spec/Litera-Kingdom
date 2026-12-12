'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Swal from 'sweetalert2'

// Swal can return focus to a button from an earlier window, so each window here returns it itself.
const look = { buttonsStyling: false, heightAuto: false, returnFocus: false, reverseButtons: true, customClass: { popup: 'lk', confirmButton: 'btn primary', cancelButton: 'btn' } }

/** Asks before something that cannot be undone. Enter and Escape both mean no. */
export async function ask(title: string, yes = 'Yes', danger = false) {
  const from = document.activeElement as HTMLElement | null
  const answer = await Swal.fire({
    ...look, icon: 'warning', title, showCancelButton: true, confirmButtonText: yes, focusCancel: true,
    customClass: { ...look.customClass, confirmButton: danger ? 'btn danger' : 'btn primary' },
    didDestroy: () => from?.focus(),
  })
  return answer.isConfirmed
}

export const problem = (text: string) => Swal.fire({ ...look, icon: 'error', title: 'That did not work', text, confirmButtonText: 'Close' })

export const toast = (title: string) => Swal.fire({
  toast: true, position: 'top-end', icon: 'success', title, showConfirmButton: false, timer: 3500, customClass: { popup: 'lk' },
})

const Dialog = createContext<{ cancel(): void; done(message?: string): void } | null>(null)
/** Null when the form sits on a page instead of in a pop-up. */
export const useDialog = () => useContext(Dialog)

/**
 * A button that opens its children in a SweetAlert window. The children go in through a portal,
 * so they stay part of the page and start fresh, with the latest saved values, at each opening.
 */
export function Modal({ label, title, children, className = 'btn', width = '42rem', aria }: {
  label: ReactNode; title: string; children: ReactNode; className?: string; width?: string; aria?: string
}) {
  const [host, setHost] = useState<HTMLElement | null>(null)
  const [leaving, setLeaving] = useState(false) // asking whether to drop what was typed
  const dirty = useRef(false)
  const open = useRef(false)
  const opener = useRef<HTMLButtonElement>(null)
  const stay = useRef<HTMLButtonElement>(null)

  const close = () => { if (open.current) Swal.close() }
  const cancel = () => { if (dirty.current) setLeaving(true); else close() }
  const show = () => {
    dirty.current = false
    setLeaving(false)
    const body = document.createElement('div')
    // Swal asks these before closing; with unsaved typing the answer is no, and the bar appears.
    const mayClose = () => { if (dirty.current) setLeaving(true); return !dirty.current }
    Swal.fire({
      title, html: body, width, heightAuto: false, returnFocus: false, showConfirmButton: false, customClass: { popup: 'lk form' },
      allowEscapeKey: mayClose, allowOutsideClick: mayClose,
      keydownListenerCapture: true, stopKeydownPropagation: false, // Escape works even when no field has focus
      didOpen: () => { open.current = true; setHost(body) },
      didDestroy: () => { open.current = false; setHost(null); opener.current?.focus() },
    })
  }
  useEffect(() => {
    if (!host) return
    const first = host.querySelector<HTMLElement>('input:not([type=file], [type=hidden], [type=radio], :disabled), textarea, select')
    const timer = setTimeout(() => first?.focus({ preventScroll: true }), 60) // after Swal places its own focus
    return () => clearTimeout(timer)
  }, [host])
  useEffect(() => { if (leaving) stay.current?.focus() }, [leaving])
  useEffect(() => close, []) // the page changed while the window was open

  const changed = () => { dirty.current = true }
  return (
    <>
      <button type="button" ref={opener} className={className} aria-label={aria} aria-haspopup="dialog" onClick={show}>{label}</button>
      {host && createPortal(
        <Dialog value={{ cancel, done: (message) => { dirty.current = false; close(); if (message) toast(message) } }}>
          {leaving && (
            <div className="leaving" role="alert">
              <strong>Close without saving?</strong>
              <div className="row">
                <button type="button" className="btn s" ref={stay} onClick={() => setLeaving(false)}>Keep editing</button>
                <button type="button" className="btn s danger" onClick={close}>Discard changes</button>
              </div>
            </div>
          )}
          <div onChange={changed} onClick={(e) => { if ((e.target as HTMLElement).closest('button[type=button]:not(.cancel)')) changed() }}>{children}</div>
        </Dialog>, host)}
    </>
  )
}

/** The bottom row of a form: the main button, and Cancel when the form is in a pop-up. */
export function FormButtons({ children, disabled, note }: { children: ReactNode; disabled?: boolean; note?: ReactNode }) {
  const dialog = useDialog()
  return (
    <div className={dialog ? 'actions' : 'row'}>
      {note}
      {dialog && <button type="button" className="btn cancel" onClick={dialog.cancel}>Cancel</button>}
      <button className="btn primary" disabled={disabled}>{children}</button>
    </div>
  )
}
