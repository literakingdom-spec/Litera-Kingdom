import { currentTeacher } from '@/lib/auth'
import { reportCsv } from '@/lib/reports'

/** /reports/students.csv?section=… */
export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  if (!(await currentTeacher())) return new Response('Sign in first.', { status: 401 })
  const name = (await params).file.replace(/\.csv$/, '')
  const csv = await reportCsv(name, new URL(request.url).searchParams.get('section'))
  if (csv === null) return new Response('No such report.', { status: 404 })
  const day = new Date().toISOString().slice(0, 10)
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'no-store',
      'Content-Disposition': `attachment; filename="litera-kingdom-${name}-${day}.csv"`,
    },
  })
}
