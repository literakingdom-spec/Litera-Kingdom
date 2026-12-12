'use client'

import { useState } from 'react'
import { deleteQuestion, moveQuestion, saveQuestion } from '@/app/actions'
import { maxScore, QUESTION_TYPES, type Question, type QuestionData, type QuestionType } from '@/lib/questions'
import { FormButtons, Modal, useDialog } from './modal'
import { ActionButton, ImageField, useRun } from './ui'

type Target = { passage_id: string } | { assessment_id: string }

export function Questions({ target, questions, essays }: { target: Target; questions: Question[]; essays: boolean }) {
  const total = questions.reduce((n, q) => n + maxScore(q), 0)
  return (
    <>
      <div className="between">
        <div>
          <h2>Questions</h2>
          <p className="small muted">{questions.length} {questions.length === 1 ? 'question' : 'questions'}, {total} points in total</p>
        </div>
        <Modal className="btn primary" label="Add question" title="Add a question" width="52rem"><Editor target={target} essays={essays} /></Modal>
      </div>
      <div>
        {questions.map((q, i) => (
          <article className="q" key={q.id}>
            <b className="num">{i + 1}</b>
            <div className="stack-s">
              <div className="between">
                <span className="row">
                  <span className="tag">{QUESTION_TYPES[q.type]}</span>
                  <span className="small muted">{maxScore(q)} {maxScore(q) === 1 ? 'point' : 'points'}</span>
                </span>
                <div className="row">
                  <ActionButton action={() => moveQuestion(q.id, true)} label={`Move question ${i + 1} up`}>↑</ActionButton>
                  <ActionButton action={() => moveQuestion(q.id, false)} label={`Move question ${i + 1} down`}>↓</ActionButton>
                  <Modal className="btn s" label="Edit" aria={`Edit question ${i + 1}`} title={`Edit question ${i + 1}`} width="52rem">
                    <Editor target={target} question={q} essays={essays} />
                  </Modal>
                  <ActionButton className="btn s danger" action={() => deleteQuestion(q.id)} confirm={`Delete question ${i + 1}?`} done="Question deleted">Delete</ActionButton>
                </div>
              </div>
              <p><strong style={{ whiteSpace: 'pre-wrap' }}>{q.prompt}</strong></p>
              {q.image_url && <img className="thumb" src={q.image_url} alt="" />}
              <Answer q={q} />
              <p className="small muted"><strong>Explanation:</strong> {q.explanation}</p>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

function Answer({ q }: { q: Question }) {
  const tick = <span className="tick" aria-hidden="true">✓</span>
  switch (q.type) {
    case 'multiple_choice':
      return <ul className="answers">{q.data.options.map((o) => (
        <li key={o.id}>{o.id === q.data.correct
          ? <>{tick}<span><strong>{o.text}</strong><span className="sr"> (correct)</span></span></>
          : <><span className="muted" aria-hidden="true">○</span>{o.text}</>}</li>))}</ul>
    case 'true_false':
      return <p>{tick} <strong>{q.data.correct ? 'True' : 'False'}</strong></p>
    case 'enumeration':
      return <ul className="answers">{q.data.answers.map((a, i) => (
        <li key={i}>{tick}<span><strong>{a[0]}</strong>{a.length > 1 && <span className="muted"> or {a.slice(1).join(', ')}</span>}</span></li>))}</ul>
    case 'matching':
      return <ul className="answers">{q.data.pairs.map((p) => <li key={p.left}><span><strong>{p.left}</strong> <span className="muted">goes with</span> {p.right}</span></li>)}</ul>
    case 'sequencing':
      return <ol style={{ margin: 0, paddingLeft: '1.3rem' }}>{q.data.items.map((s) => <li key={s}>{s}</li>)}</ol>
    case 'essay':
      return <p className="small">{q.data.min_words > 0 && <>At least {q.data.min_words} words. </>}{q.data.rubric && <><strong>Rubric:</strong> {q.data.rubric}</>}</p>
  }
}

const COUNTED: Partial<Record<QuestionType, string>> = {
  enumeration: 'Points for each correct answer', matching: 'Points for each correct pair',
  sequencing: 'Points for each event in the right place',
}
const replace = <T,>(list: T[], i: number, v: T) => list.map((x, n) => (n === i ? v : x))
const without = <T,>(list: T[], i: number) => list.filter((_, n) => n !== i)

const Remove = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button type="button" className="btn s" aria-label={label} title={label} onClick={onClick}>×</button>
)
const Add = ({ children, onClick }: { children: string; onClick: () => void }) => (
  <button type="button" className="btn s" style={{ marginTop: '.6rem' }} onClick={onClick}>{children}</button>
)

/** Each type keeps its own fields, so switching type and back loses nothing. */
function Editor({ target, question, essays }: { target: Target; question?: Question; essays: boolean }) {
  const dialog = useDialog()
  const saved = <T extends QuestionType>(t: T) => (question?.type === t ? (question.data as QuestionData[T]) : null)
  const [type, setType] = useState<QuestionType>(question?.type ?? (essays ? 'essay' : 'multiple_choice'))
  const [prompt, setPrompt] = useState(question?.prompt ?? '')
  const [image, setImage] = useState(question?.image_url ?? '')
  const [points, setPoints] = useState(question?.points ?? (essays ? 10 : 1))
  const [explanation, setExplanation] = useState(question?.explanation ?? '')
  const [hint, setHint] = useState(question?.hint ?? '')
  const [options, setOptions] = useState(saved('multiple_choice')?.options ?? [1, 2, 3, 4].map((n) => ({ id: `opt-${n}`, text: '' })))
  const [correct, setCorrect] = useState(saved('multiple_choice')?.correct ?? '')
  const [truth, setTruth] = useState<boolean | null>(saved('true_false')?.correct ?? null)
  const [answers, setAnswers] = useState(saved('enumeration')?.answers.map((a) => a.join(' / ')) ?? ['', '', ''])
  const [pairs, setPairs] = useState(saved('matching')?.pairs ?? [0, 1, 2].map(() => ({ left: '', right: '' })))
  const [items, setItems] = useState(saved('sequencing')?.items ?? ['', '', '', ''])
  const [minWords, setMinWords] = useState(saved('essay')?.min_words ?? 40)
  const [rubric, setRubric] = useState(saved('essay')?.rubric ?? '')
  const { pending, error, run } = useRun()

  const data = {
    multiple_choice: { options, correct },
    true_false: { correct: truth },
    enumeration: { answers: answers.map((a) => a.split('/')) },
    matching: { pairs },
    sequencing: { items },
    essay: { min_words: minWords, rubric },
  }[type]
  const types = (Object.keys(QUESTION_TYPES) as QuestionType[]).filter((t) => essays || t !== 'essay')
  const choose = (t: QuestionType) => {
    if (!question && (t === 'essay') !== (type === 'essay')) setPoints(t === 'essay' ? 10 : 1)
    setType(t)
  }
  const nextOption = () => `opt-${Math.max(0, ...options.map((o) => Number(o.id.split('-')[1]) || 0)) + 1}`

  return (
    <form className="editor" onSubmit={(e) => {
      e.preventDefault()
      run(() => saveQuestion(target, question?.id ?? null, { type, prompt, image_url: image, points, explanation, hint, data }),
        () => dialog?.done(question ? 'Question saved' : 'Question added'))
    }}>
      <section className="part">
        <h3>The question</h3>
        <fieldset>
          <legend style={{ marginBottom: '.4rem' }}>Question type</legend>
          <div className="seg">
            {types.map((t) => <label key={t}><input type="radio" name="type" checked={type === t} onChange={() => choose(t)} />{QUESTION_TYPES[t]}</label>)}
          </div>
        </fieldset>
        <label className="field">{type === 'true_false' ? 'Statement' : 'Question'}
          <textarea rows={3} required value={prompt} onChange={(e) => setPrompt(e.target.value)} />
        </label>
        <ImageField label="Picture (optional)" value={image} onChange={setImage} />
      </section>

      <section className="part">
        <h3>{type === 'essay' ? 'How it is scored' : 'The right answer'}</h3>

        {type === 'multiple_choice' && (
          <fieldset>
            <legend>Choices <span className="muted small">(select the correct one)</span></legend>
            {options.map((o, i) => (
              <div className="optrow" key={o.id}>
                <input type="radio" name="correct" checked={correct === o.id} onChange={() => setCorrect(o.id)} aria-label={`Choice ${i + 1} is correct`} />
                <input value={o.text} aria-label={`Choice ${i + 1}`} onChange={(e) => setOptions(replace(options, i, { ...o, text: e.target.value }))} />
                {options.length > 2 && <Remove label={`Remove choice ${i + 1}`} onClick={() => { setOptions(without(options, i)); if (correct === o.id) setCorrect('') }} />}
              </div>
            ))}
            <Add onClick={() => setOptions([...options, { id: nextOption(), text: '' }])}>Add choice</Add>
          </fieldset>
        )}
        {type === 'true_false' && (
          <fieldset>
            <legend style={{ marginBottom: '.4rem' }}>The statement is</legend>
            <div className="seg">
              {[true, false].map((v) => <label key={String(v)}><input type="radio" name="truth" checked={truth === v} onChange={() => setTruth(v)} />{v ? 'True' : 'False'}</label>)}
            </div>
          </fieldset>
        )}
        {type === 'enumeration' && (
          <fieldset>
            <legend>Accepted answers</legend>
            <p className="small muted">One answer per box, in any order. Use a slash for other spellings you accept, such as “simile / similes”. Capital letters and punctuation do not matter.</p>
            {answers.map((a, i) => (
              <div className="optrow" key={i}>
                <input value={a} aria-label={`Answer ${i + 1}`} onChange={(e) => setAnswers(replace(answers, i, e.target.value))} />
                {answers.length > 1 && <Remove label={`Remove answer ${i + 1}`} onClick={() => setAnswers(without(answers, i))} />}
              </div>
            ))}
            <Add onClick={() => setAnswers([...answers, ''])}>Add answer</Add>
          </fieldset>
        )}
        {type === 'matching' && (
          <fieldset>
            <legend>Pairs</legend>
            <p className="small muted">Type each pair side by side. The app mixes up the right column.</p>
            {pairs.map((p, i) => (
              <div className="optrow" key={i}>
                <input value={p.left} aria-label={`Pair ${i + 1}, left`} onChange={(e) => setPairs(replace(pairs, i, { ...p, left: e.target.value }))} />
                <input value={p.right} aria-label={`Pair ${i + 1}, right`} onChange={(e) => setPairs(replace(pairs, i, { ...p, right: e.target.value }))} />
                {pairs.length > 2 && <Remove label={`Remove pair ${i + 1}`} onClick={() => setPairs(without(pairs, i))} />}
              </div>
            ))}
            <Add onClick={() => setPairs([...pairs, { left: '', right: '' }])}>Add pair</Add>
          </fieldset>
        )}
        {type === 'sequencing' && (
          <fieldset>
            <legend>Events in the correct order</legend>
            <p className="small muted">The app mixes these up for the student.</p>
            {items.map((s, i) => (
              <div className="optrow" key={i}>
                <span className="num muted">{i + 1}</span>
                <input value={s} aria-label={`Event ${i + 1}`} onChange={(e) => setItems(replace(items, i, e.target.value))} />
                {items.length > 2 && <Remove label={`Remove event ${i + 1}`} onClick={() => setItems(without(items, i))} />}
              </div>
            ))}
            <Add onClick={() => setItems([...items, ''])}>Add event</Add>
          </fieldset>
        )}
        {type === 'essay' && (
          <div className="fields">
            <label className="field">Fewest words
              <input type="number" min={0} max={1000} value={minWords} onChange={(e) => setMinWords(Number(e.target.value))} />
            </label>
            <label className="field" style={{ gridColumn: '1 / -1' }}><span>Rubric <span className="hint">(only teachers see this)</span></span>
              <textarea rows={2} value={rubric} onChange={(e) => setRubric(e.target.value)} />
            </label>
          </div>
        )}

        <label className="field points">{COUNTED[type] ?? 'Points'}
          <input type="number" min={1} max={100} value={points} onChange={(e) => setPoints(Number(e.target.value))} />
        </label>
      </section>

      <section className="part">
        <h3>Help for the student</h3>
        <label className="field"><span>Explanation <span className="hint">(shown after the student answers)</span></span>
          <textarea rows={3} required value={explanation} onChange={(e) => setExplanation(e.target.value)} />
        </label>
        <label className="field"><span>Hint <span className="hint">(optional, for students who are retrying)</span></span>
          <input value={hint} onChange={(e) => setHint(e.target.value)} />
        </label>
      </section>
      {error && <p className="note bad" role="alert">{error}</p>}
      <FormButtons disabled={pending}>{pending ? 'Saving…' : question ? 'Save question' : 'Add question'}</FormButtons>
    </form>
  )
}
