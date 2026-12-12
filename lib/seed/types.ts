import type { QuestionData, QuestionType } from '../questions.ts'

export type SeedQuestion = {
  [T in QuestionType]: { type: T; prompt: string; data: QuestionData[T]; points: number; explanation: string; hint?: string }
}[QuestionType]

export interface SeedStory {
  title: string; author: string; summary: string; cover_url?: string; full_text: string
  passages: { attraction_key: string; title: string; difficulty: string; body: string; questions: SeedQuestion[] }[]
}
export interface SeedTest {
  kind: 'pretest' | 'posttest'; title: string; instructions: string; passage: string; questions: SeedQuestion[]
}

/** choices(2, 'A', 'B', 'C'): the second choice is correct. */
export const choices = (correct: number, ...texts: string[]): QuestionData['multiple_choice'] => ({
  options: texts.map((text, i) => ({ id: `opt-${i + 1}`, text })), correct: `opt-${correct}`,
})
