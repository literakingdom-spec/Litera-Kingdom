// Question shapes, validation and scoring. No imports, so the same file can be
// tested directly and its rules copied into the mobile app for offline feedback.

export const QUESTION_TYPES = {
  multiple_choice: 'Multiple choice',
  true_false: 'True or false',
  enumeration: 'Enumeration',
  matching: 'Matching',
  sequencing: 'Sequencing',
  essay: 'Essay',
} as const
export type QuestionType = keyof typeof QUESTION_TYPES

export interface QuestionData {
  multiple_choice: { options: { id: string; text: string }[]; correct: string }
  true_false: { correct: boolean }
  /** One entry per item; each entry lists every accepted spelling. */
  enumeration: { answers: string[][] }
  matching: { pairs: { left: string; right: string }[] }
  /** Stored in the correct order. */
  sequencing: { items: string[] }
  essay: { min_words: number; rubric: string }
}

export type Question = {
  [T in QuestionType]: {
    id: string
    type: T
    prompt: string
    image_url: string | null
    data: QuestionData[T]
    points: number
    explanation: string
    hint: string
    position: number
  }
}[QuestionType]

type Result<T> = { ok: true; value: T } | { ok: false; error: string }
const fail = (error: string) => ({ ok: false as const, error })

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const hasDuplicates = (items: string[]) => new Set(items.map((i) => i.toLowerCase())).size !== items.length

/** Cleans what the editor sends and explains anything that would make the question unanswerable. */
export function parseData(type: QuestionType, raw: any): Result<QuestionData[QuestionType]> {
  switch (type) {
    case 'multiple_choice': {
      const options = list(raw?.options)
        .map((o: any, i) => ({ id: text(o?.id) || `opt-${i + 1}`, text: text(o?.text) }))
        .filter((o) => o.text)
      if (options.length < 2) return fail('Add at least two choices.')
      if (hasDuplicates(options.map((o) => o.text))) return fail('Two choices are the same.')
      if (hasDuplicates(options.map((o) => o.id))) return fail('Two choices share an id.')
      if (!options.some((o) => o.id === raw?.correct)) return fail('Mark which choice is correct.')
      return { ok: true, value: { options, correct: raw.correct } }
    }
    case 'true_false':
      if (typeof raw?.correct !== 'boolean') return fail('Choose whether the statement is true or false.')
      return { ok: true, value: { correct: raw.correct } }
    case 'enumeration': {
      const answers = list(raw?.answers)
        .map((a) => list(a).map(text).filter(Boolean))
        .filter((a) => a.length)
      if (!answers.length) return fail('Add at least one accepted answer.')
      const all = answers.flatMap((a) => [...new Set(a.map(normalize))])
      if (new Set(all).size !== all.length) return fail('The same answer appears on two lines.')
      return { ok: true, value: { answers } }
    }
    case 'matching': {
      const pairs = list(raw?.pairs)
        .map((p: any) => ({ left: text(p?.left), right: text(p?.right) }))
        .filter((p) => p.left || p.right)
      if (pairs.length < 2) return fail('Add at least two pairs.')
      if (pairs.some((p) => !p.left || !p.right)) return fail('Every pair needs both sides filled in.')
      if (hasDuplicates(pairs.map((p) => p.left)) || hasDuplicates(pairs.map((p) => p.right)))
        return fail('Each side of a pair can be used only once.')
      return { ok: true, value: { pairs } }
    }
    case 'sequencing': {
      const items = list(raw?.items).map(text).filter(Boolean)
      if (items.length < 2) return fail('Add at least two events to put in order.')
      if (hasDuplicates(items)) return fail('Two events are the same.')
      return { ok: true, value: { items } }
    }
    case 'essay': {
      const min = Number(raw?.min_words)
      return {
        ok: true,
        value: { min_words: Number.isFinite(min) ? Math.min(1000, Math.max(0, Math.round(min))) : 0, rubric: text(raw?.rubric) },
      }
    }
    default:
      return fail('Choose a question type.')
  }
}

/** How many separately scored parts a question has. `points` is worth one part. */
export function partCount(q: Question): number {
  switch (q.type) {
    case 'enumeration': return q.data.answers.length
    case 'matching': return q.data.pairs.length
    case 'sequencing': return q.data.items.length
    default: return 1
  }
}

export const maxScore = (q: Question) => q.points * partCount(q)

/** "The Simile." and "simile" are the same answer. */
export function normalize(s: string): string {
  return s
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ').trim()
    .replace(/^(a|an|the) (?=.)/, '')
}

/** Points earned, or null when a teacher has to read it. */
export function scoreResponse(q: Question, response: unknown): number | null {
  switch (q.type) {
    case 'multiple_choice':
    case 'true_false':
      return response === q.data.correct ? q.points : 0
    case 'enumeration': {
      const given = new Set(list(response).map((r) => normalize(text(r))).filter(Boolean))
      // Only as many answers as there are blanks count, so listing everything does not pay.
      const counted = [...given].slice(0, q.data.answers.length)
      const right = q.data.answers.filter((alts) => alts.some((a) => counted.includes(normalize(a)))).length
      return right * q.points
    }
    case 'matching': {
      const given = (response && typeof response === 'object' ? response : {}) as Record<string, unknown>
      return q.data.pairs.filter((p) => Object.hasOwn(given, p.left) && given[p.left] === p.right).length * q.points
    }
    case 'sequencing': {
      const given = list(response)
      return q.data.items.filter((item, i) => given[i] === item).length * q.points
    }
    case 'essay':
      return text(response) ? null : 0 // a blank essay needs no reading
  }
}

/** What the phone receives. Practice levels carry the answer so feedback works offline; tests do not. */
export function forPhone(q: Question, withAnswer: boolean) {
  const base = {
    id: q.id, type: q.type, prompt: q.prompt, image_url: q.image_url, points: q.points, max_score: maxScore(q),
  }
  const help = withAnswer ? { hint: q.hint, explanation: q.explanation } : {}
  const answer = (value: unknown) => (withAnswer ? { answer: value } : {})
  // Alphabetical, so the order sent gives nothing away. The app shuffles for display.
  const sorted = (items: string[]) => [...items].sort((a, b) => a.localeCompare(b))
  switch (q.type) {
    case 'multiple_choice': return { ...base, ...help, options: q.data.options, ...answer(q.data.correct) }
    case 'true_false': return { ...base, ...help, ...answer(q.data.correct) }
    case 'enumeration': return { ...base, ...help, blanks: q.data.answers.length, ...answer(q.data.answers) }
    case 'matching':
      return {
        ...base, ...help,
        left: q.data.pairs.map((p) => p.left),
        right: sorted(q.data.pairs.map((p) => p.right)),
        ...answer(Object.fromEntries(q.data.pairs.map((p) => [p.left, p.right]))),
      }
    case 'sequencing': return { ...base, ...help, items: sorted(q.data.items), ...answer(q.data.items) }
    case 'essay': return { ...base, ...help, min_words: q.data.min_words }
  }
}

/** pass: next level opens. retry: try again or reinforce. repeat: guided feedback, then redo. */
export function outcomeFor(percent: number | null, s: { pass_percent: number; retry_percent: number }) {
  if (percent === null) return 'pending_review' as const
  if (percent >= s.pass_percent) return 'pass' as const
  return percent >= s.retry_percent ? ('retry' as const) : ('repeat' as const)
}
