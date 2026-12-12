/** Splits on blank lines. Text pasted with no blank lines has one paragraph per line. */
export function paragraphs(text: string): string[] {
  const clean = text.replace(/\r\n?/g, '\n')
  return clean.split(/\n[^\S\n]*\n/.test(clean.trim()) ? /\n[^\S\n]*\n/ : /\n/).map((p) => p.trim()).filter(Boolean)
}
export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length
export const MAX_STORY = 400_000 // characters, far beyond 100 paragraphs
export const MAX_PASSAGE = 60_000
