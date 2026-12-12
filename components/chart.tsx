'use client'
import {
  BarController, BarElement, CategoryScale, Chart as ChartJs, Filler, LinearScale, LineController, LineElement, PointElement, Tooltip,
  type ChartConfiguration, type Plugin,
} from 'chart.js'
import { useEffect, useRef } from 'react'

ChartJs.register(BarController, BarElement, LineController, LineElement, PointElement, CategoryScale, LinearScale, Filler, Tooltip)

const BLUE = '#2348a8', HOVER = '#3f6fdc', INK = '#14203f', MUTED = '#4d587a', GRID = '#dfe3ee'
export interface ChartRow { label: string; value: number | null; detail?: string; color?: string }
interface Props {
  /** bars: compare names. columns: compare steps in order. line: change over days. */
  kind: 'bars' | 'columns' | 'line'
  /** What the numbers are, such as "Average score". Heads the table and is read aloud. */
  name: string
  rows: ChartRow[]
  percent?: boolean
  /** A dashed line to compare with, such as the passing score. */
  mark?: { at: number; label: string }
}

/** Breaks a long name into two lines of similar length. */
function wrap(label: string, room: number) {
  if (label.length <= room) return label
  const words = label.split(' ')
  let best = label.length, cut = 0
  for (let i = 1; i < words.length; i++) {
    const longest = Math.max(words.slice(0, i).join(' ').length, words.slice(i).join(' ').length)
    if (longest < best) { best = longest; cut = i }
  }
  return cut ? [words.slice(0, cut).join(' '), words.slice(cut).join(' ')] : label
}

/** A Chart.js chart, with the same numbers in a table underneath for anyone who cannot use the picture. */
export function Chart({ kind, name, rows, percent, mark }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const chart = useRef<ChartJs | null>(null)
  const show = (v: number | null) => (v === null ? '–' : `${Math.round(v).toLocaleString('en')}${percent ? '%' : ''}`)
  const data = JSON.stringify([kind, name, rows, percent, mark]) // redraw only when the numbers change

  useEffect(() => {
    const font = getComputedStyle(document.body).fontFamily
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const across = kind === 'bars'
    const values = rows.map((r) => r.value)
    const peak = values.lastIndexOf(Math.max(...values.map((v) => v ?? 0)))

    // Numbers on the bars, and the dashed line with its name.
    const notes: Plugin = {
      id: 'notes',
      afterDatasetsDraw(c) {
        const { ctx, scales, chartArea } = c
        ctx.save()
        if (mark) {
          const x = scales.x.getPixelForValue(mark.at), text = `${mark.label} ${mark.at}%`
          ctx.beginPath(); ctx.moveTo(x, chartArea.top - 4); ctx.lineTo(x, chartArea.bottom)
          ctx.strokeStyle = '#fffdf8'; ctx.lineWidth = 4; ctx.stroke() // keeps the dashes visible across a dark bar
          ctx.strokeStyle = MUTED; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]); ctx.stroke()
          ctx.fillStyle = MUTED; ctx.font = `500 13px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'
          const half = ctx.measureText(text).width / 2
          ctx.fillText(text, Math.min(x, chartArea.right + 38 - half), chartArea.top - 7)
        }
        ctx.fillStyle = INK; ctx.font = `600 14px ${font}`
        c.getDatasetMeta(0).data.forEach((el, i) => {
          const v = values[i]
          if (kind === 'line' ? i !== peak || !v : v === null && !across) return
          ctx.textAlign = across ? 'left' : 'center'; ctx.textBaseline = across ? 'middle' : 'bottom'
          if (across) {
            const x = (v === null ? chartArea.left : el.x) + 7, text = show(v), w = ctx.measureText(text).width
            // A clear patch keeps the number readable where the dashed line crosses it.
            ctx.fillStyle = '#fffdf8'; ctx.fillRect(x - 3, el.y - 9, w + 6, 18); ctx.fillStyle = INK
            ctx.fillText(text, x, el.y + 1)
          } else ctx.fillText(show(v), el.x, el.y - (kind === 'line' ? 10 : 5))
        })
        ctx.restore()
      },
    }
    const ticks = { color: MUTED, font: { family: font, size: 13 } }
    const amount = {
      beginAtZero: true, max: percent ? 100 : undefined, suggestedMax: percent ? undefined : 4, border: { display: false }, grid: { color: GRID },
      ticks: { ...ticks, precision: 0, stepSize: percent ? 25 : undefined, maxTicksLimit: 5, callback: (v: string | number) => `${v}${percent ? '%' : ''}` },
    }
    const label = {
      grid: { display: false }, border: { color: '#838daa' },
      ticks: {
        ...ticks, color: across ? INK : MUTED, autoSkip: kind === 'line', maxRotation: 0, autoSkipPadding: 14,
        callback(this: { chart: ChartJs }, _: unknown, i: number) { return kind === 'line' ? rows[i].label : wrap(rows[i].label, this.chart.width < 480 ? 16 : 26) },
      },
    }
    const config = {
      type: kind === 'line' ? 'line' : 'bar',
      data: {
        labels: rows.map((r) => r.label),
        datasets: [{
          label: name, data: values,
          ...(kind === 'line'
            ? { borderColor: BLUE, borderWidth: 2, backgroundColor: 'rgb(35 72 168 / .1)', fill: true, borderJoinStyle: 'round', pointRadius: 0, pointHoverRadius: 5, pointBackgroundColor: BLUE, pointBorderColor: '#fffdf8', pointBorderWidth: 2, pointHoverBorderWidth: 2 }
            : { backgroundColor: rows.map((r) => r.color ?? BLUE), hoverBackgroundColor: rows.map((r) => r.color ?? HOVER), maxBarThickness: across ? 20 : 24, borderRadius: 4, borderSkipped: 'start' }),
        }],
      },
      options: {
        indexAxis: across ? 'y' : 'x', maintainAspectRatio: false, animation: still ? false : { duration: 900, easing: 'easeOutQuart' },
        interaction: { mode: 'index', intersect: false, axis: across ? 'y' : 'x' },
        layout: { padding: { top: mark ? 24 : across ? 4 : 24, right: across ? 46 : 8 } },
        scales: across ? { x: amount, y: label } : { x: label, y: amount },
        plugins: {
          tooltip: {
            displayColors: false, backgroundColor: '#14203f', padding: 10, cornerRadius: 8, caretSize: 6,
            titleFont: { family: font, size: 15, weight: 700 }, bodyFont: { family: font, size: 13 },
            callbacks: {
              title: ([t]: { dataIndex: number }[]) => (rows[t.dataIndex].value === null ? 'No scores yet' : show(rows[t.dataIndex].value)),
              label: (t: { dataIndex: number }) => rows[t.dataIndex].label,
              afterLabel: (t: { dataIndex: number }) => rows[t.dataIndex].detail ?? '',
            },
          },
        },
      },
      plugins: [notes],
    } as unknown as ChartConfiguration
    const drawn = new ChartJs(canvas.current!, config)
    chart.current = drawn
    let gone = false
    document.fonts.ready.then(() => { if (!gone) drawn.update('none') }) // labels were measured before the font arrived
    // Paper is narrower than the screen.
    const before = () => drawn.resize(600, drawn.height), after = () => drawn.resize()
    addEventListener('beforeprint', before); addEventListener('afterprint', after)
    return () => { gone = true; removeEventListener('beforeprint', before); removeEventListener('afterprint', after); drawn.destroy() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const height = kind === 'bars' ? rows.length * 42 + (mark ? 62 : 42) : 290
  return (
    <div className="chart">
      <div className="plot" style={{ height }}>
        <canvas ref={canvas} role="img" aria-label={`Chart: ${name}. The same numbers are in the table below.`} />
      </div>
      <details className="no-print">
        <summary>Show as a table</summary>
        <div className="scroll"><table>
          <thead><tr><th>{kind === 'line' ? 'Day' : 'Name'}</th><th className="r">{name}</th>{rows.some((r) => r.detail) && <th>Details</th>}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.label}><td>{r.label}</td><td className="r">{show(r.value)}</td>{rows.some((x) => x.detail) && <td className="muted">{r.detail}</td>}</tr>)}</tbody>
        </table></div>
      </details>
    </div>
  )
}
