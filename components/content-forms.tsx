'use client'

import { useId, useRef, useState, type ReactNode } from 'react'
import { saveAttraction, saveFullText, saveLevelPicture, savePassage, updateAssessment, updateStory, type Result } from '@/app/actions'
import { paragraphs, wordCount } from '@/lib/text'
import { FormButtons, toast, useDialog } from './modal'
import { ImageField, useRun } from './ui'

/** A form that knows whether it has unsaved changes. */
function useDraft<T extends object>(initial: T, save: (value: T) => Promise<Result>) {
  const [value, setValue] = useState(initial)
  const [state, setState] = useState<'clean' | 'dirty' | 'saved'>('clean')
  const { pending, error, run } = useRun()
  const dialog = useDialog()
  const set = (patch: Partial<T>) => { setValue((v) => ({ ...v, ...patch })); setState('dirty') }
  const form = (children: ReactNode, button = 'Save changes') => (
    <form className="stack-s" onSubmit={(e) => { e.preventDefault(); run(() => save(value), () => { if (dialog) dialog.done('Saved'); else setState('saved') }) }}>
      {children}
      {error && <p className="note bad" role="alert">{error}</p>}
      <FormButtons disabled={pending || state !== 'dirty'}
        note={<span className="small muted" role="status">{{ clean: '', dirty: 'You have unsaved changes.', saved: 'Saved.' }[state]}</span>}>
        {pending ? 'Saving…' : button}
      </FormButtons>
    </form>
  )
  return { value, set, form }
}

type GradeOption = { id: string; name: string }
const GradeSelect = ({ value, onChange, grades }: { value: string; onChange: (v: string) => void; grades: GradeOption[] }) => (
  <label className="field">For
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Every grade level</option>
      {grades.map((g) => <option key={g.id} value={g.id}>{g.name} only</option>)}
    </select>
  </label>
)

export function StoryForm({ story, grades }: {
  story: { id: string; title: string; author: string; summary: string; grade_level_id: string }; grades: GradeOption[]
}) {
  const { value, set, form } = useDraft(story, (v) => updateStory(story.id, v))
  return form(<>
    <div className="fields">
      <label className="field">Title<input value={value.title} onChange={(e) => set({ title: e.target.value })} required /></label>
      <label className="field">Author or source<input value={value.author} onChange={(e) => set({ author: e.target.value })} /></label>
      <GradeSelect value={value.grade_level_id} onChange={(grade_level_id) => set({ grade_level_id })} grades={grades} />
    </div>
    <label className="field">Summary<textarea rows={3} value={value.summary} onChange={(e) => set({ summary: e.target.value })} /></label>
  </>)
}

/** Saves as soon as the upload finishes: there is nothing else to fill in. */
export function LevelPicture({ id, value }: { id: string; value: string }) {
  const { pending, error, run } = useRun()
  return (
    <div className="levelpic">
      {value ? <img src={value} alt="Current level picture" /> : <div className="empty">No picture yet</div>}
      <div className="stack-s">
        <p>Each story is one level. The app downloads this picture with the story and shows it for the level, even offline.</p>
        <p className="small muted">JPG, PNG or WebP, up to 10 MB. A wide picture (4:3) fits best.</p>
        <ImageField label="" preview={false} value={value} onChange={(url) => run(() => saveLevelPicture(id, url), () => toast(url ? 'Level picture saved' : 'Level picture removed'))} />
        <p className="small muted" role="status">{pending ? 'Saving…' : ''}</p>
        {error && <p className="note bad" role="alert">{error}</p>}
      </div>
    </div>
  )
}

/** A large text box with a running count, which can also be filled from a .txt file. */
function LongText({ label, rows, value, onChange }: { label: string; rows: number; value: string; onChange: (text: string) => void }) {
  const id = useId()
  const file = useRef<HTMLInputElement>(null)
  const [before, setBefore] = useState<string | null>(null) // what a loaded file replaced
  const count = paragraphs(value).length
  async function load(picked: File | undefined) {
    if (!picked) return
    const text = await picked.text()
    if (value) setBefore(value)
    onChange(text.replace(/\r\n/g, '\n'))
  }
  return (
    <div className="field">
      <div className="between">
        <label htmlFor={id}>{label}</label>
        <div className="row">
          <span className="small muted num">{count.toLocaleString('en')} {count === 1 ? 'paragraph' : 'paragraphs'}, {wordCount(value).toLocaleString('en')} words</span>
          <input ref={file} type="file" accept=".txt,text/plain" hidden
            onChange={(e) => { const input = e.target; load(input.files?.[0]).finally(() => { input.value = '' }) }} />
          {before !== null && <button type="button" className="btn s" onClick={() => { onChange(before); setBefore(null) }}>Bring back my text</button>}
          <button type="button" className="btn s" onClick={() => file.current?.click()}>Load a .txt file</button>
        </div>
      </div>
      <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder="Type or paste here. Leave a blank line between paragraphs." />
    </div>
  )
}

export function FullTextForm({ id, text }: { id: string; text: string }) {
  const { value, set, form } = useDraft({ text }, (v) => saveFullText(id, v.text))
  return form(<LongText label="Complete text" rows={20} value={value.text} onChange={(t) => set({ text: t })} />, 'Save whole story')
}

export function PassageForm({ passage }: {
  passage: { id: string; title: string; body: string; image_url: string; difficulty: string }
}) {
  const { value, set, form } = useDraft(passage, (v) => savePassage(passage.id, v))
  return form(<>
    <div className="fields">
      <label className="field">Passage title<input value={value.title} onChange={(e) => set({ title: e.target.value })} /></label>
      <label className="field">Difficulty
        <select value={value.difficulty} onChange={(e) => set({ difficulty: e.target.value })}>
          <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
        </select>
      </label>
    </div>
    <LongText label="Text" rows={14} value={value.body} onChange={(body) => set({ body })} />
    <ImageField label="Picture for this passage" value={value.image_url} onChange={(image_url) => set({ image_url })} />
  </>, 'Save passage')
}

export function AssessmentForm({ test, grades }: {
  test: { id: string; title: string; instructions: string; passage: string; grade_level_id: string }; grades: GradeOption[]
}) {
  const { value, set, form } = useDraft(test, (v) => updateAssessment(test.id, v))
  return form(<>
    <div className="fields">
      <label className="field">Title<input value={value.title} onChange={(e) => set({ title: e.target.value })} required /></label>
      <GradeSelect value={value.grade_level_id} onChange={(grade_level_id) => set({ grade_level_id })} grades={grades} />
    </div>
    <label className="field">Instructions<textarea rows={2} value={value.instructions} onChange={(e) => set({ instructions: e.target.value })} /></label>
    <label className="field"><span>Passage <span className="hint">(optional)</span></span>
      <textarea rows={7} value={value.passage} onChange={(e) => set({ passage: e.target.value })} /></label>
  </>)
}

export function AttractionForm({ zone }: {
  zone: { key: string; instructions: string; image_url: string; unlock_stars: number }
}) {
  const { value, set, form } = useDraft(zone, (v) => saveAttraction(zone.key, v))
  return form(<>
    <label className="field">Mission instructions<textarea rows={4} value={value.instructions} onChange={(e) => set({ instructions: e.target.value })} /></label>
    <label className="field">Stars needed to open
      <input type="number" min={0} value={value.unlock_stars} onChange={(e) => set({ unlock_stars: Number(e.target.value) })} /></label>
    <ImageField label="Picture" value={value.image_url} fallback={`/attractions/${zone.key}.svg`} onChange={(image_url) => set({ image_url })} />
  </>)
}
