import type postgres from 'postgres'
import { ARACHNE } from './arachne.ts'
import { ICARUS } from './icarus.ts'
import { PERSEPHONE } from './persephone.ts'
import { POSTTEST, PRETEST } from './tests.ts'
import type { SeedQuestion } from './types.ts'

export const STORIES = [ICARUS, PERSEPHONE, ARACHNE]
export const TESTS = [PRETEST, POSTTEST]

/** Publishes the samples. Anything with the same title is left as the teacher has it, except that a
    blank whole story is filled in. */
export async function loadSeed(tx: postgres.TransactionSql) {
  const added: string[] = []
  const addQuestions = async (parent: { passage_id: string } | { assessment_id: string }, questions: SeedQuestion[]) => {
    const rows = questions.map((q, i) => ({
      ...parent, type: q.type, prompt: q.prompt, data: tx.json(q.data as never), points: q.points,
      explanation: q.explanation, hint: q.hint ?? '', position: i + 1,
    }))
    await tx`insert into questions ${tx(rows)}`
  }
  for (const s of STORIES) {
    const [exists] = await tx`select 1 from stories where title = ${s.title}`
    if (exists) {
      const filled = await tx`update stories set full_text = ${s.full_text} where title = ${s.title} and full_text = '' returning id`
      if (filled.length) added.push(`${s.title} (whole story)`)
      continue
    }
    const [story] = await tx`
      insert into stories (title, author, summary, full_text, cover_url, position, status, published_at)
      values (${s.title}, ${s.author}, ${s.summary}, ${s.full_text}, ${s.cover_url ?? null},
        (select coalesce(max(position), 0) + 1 from stories), 'published', now()) returning id`
    for (const p of s.passages) {
      const [passage] = await tx`
        insert into passages (story_id, attraction_key, title, body, difficulty)
        values (${story.id}, ${p.attraction_key}, ${p.title}, ${p.body}, ${p.difficulty}) returning id`
      await addQuestions({ passage_id: passage.id }, p.questions)
    }
    added.push(s.title)
  }
  for (const t of TESTS) {
    const [exists] = await tx`select 1 from assessments where title = ${t.title}`
    if (exists) continue
    const [test] = await tx`
      insert into assessments (kind, title, instructions, passage, status)
      values (${t.kind}, ${t.title}, ${t.instructions}, ${t.passage}, 'published') returning id`
    await addQuestions({ assessment_id: test.id }, t.questions)
    added.push(t.title)
  }
  return added
}
