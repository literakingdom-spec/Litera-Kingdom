// Draws every illustration into public/. Run: node scripts/draw-art.mjs
// One script so the outline weight, colours and shapes stay consistent.
import { mkdirSync, writeFileSync } from 'node:fs'

// Colours follow the app icon: night teal, parchment, gilding, phoenix flame and laurel.
const C = {
  ink: '#1a282e', marble: '#fbf1d8', shade: '#dccb9f', gold: '#e7a325', goldDark: '#b0700f', sea: '#3c8391',
  deep: '#1f5566', sky: '#f3dfb4', leaf: '#7f8c3c', leafDark: '#56652a', sand: '#f3d9a0', sandDark: '#d3ab66',
  red: '#d2601a', violet: '#4a5a86', pink: '#c4543c', teal: '#2b7b78', amber: '#e08a1e', wine: '#7d2f14', blue: '#1f5566',
}
const OUT = new URL('../public/', import.meta.url)
for (const d of ['attractions', 'ranks', 'badges', 'avatars', 'levels', 'kingdom']) mkdirSync(new URL(d, OUT), { recursive: true })
const save = (name, w, h, body, title) =>
  writeFileSync(new URL(name, OUT),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${title}</title>` +
    `<g stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>\n`)

// ── Primitives ──
const S = (w = 4) => `stroke="${C.ink}" stroke-width="${w}"`
const p = (d, fill = 'none', w = 4, extra = '') => `<path d="${d}" fill="${fill}" ${w ? S(w) : ''} ${extra}/>`
const line = (d, color, w) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`
const r = (x, y, w, h, fill, rx = 2, sw = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${sw ? S(sw) : ''}/>`
const c = (x, y, rad, fill, sw = 4) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" ${sw ? S(sw) : ''}/>`
const e = (x, y, rx, ry, fill, sw = 4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${sw ? S(sw) : ''}/>`
const g = (x, y, s, body, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${body}</g>`
const range = (n) => [...Array(n).keys()]
const polar = (cx, cy, rad, deg) => [cx + rad * Math.cos((deg * Math.PI) / 180), cy + rad * Math.sin((deg * Math.PI) / 180)]
const f = (n) => Math.round(n * 10) / 10

const column = (x, y, w, h) =>
  r(x, y, w, h, C.marble, 1, 3) +
  [0.33, 0.66].map((t) => line(`M${x + w * t} ${y + 8}V${y + h - 6}`, C.shade, 3)).join('') +
  r(x - 4, y - 5, w + 8, 8, C.marble, 2, 3) + r(x - 4, y + h - 3, w + 8, 8, C.marble, 2, 3)
const temple = (x, base, w, h, roof, cols = 4) => {
  const colW = 13, gap = (w - 24 - colW) / (cols - 1), top = base - h
  return r(x + 6, top, w - 12, h, '#15303b', 0, 3) +
    range(cols).map((i) => column(x + 12 + gap * i, top + 6, colW, h - 16)).join('') +
    r(x - 8, base - 6, w + 16, 12, C.marble, 2) + r(x - 2, top - 12, w + 4, 14, C.marble, 2) +
    p(`M${x - 10} ${top - 12}L${x + w / 2} ${top - 12 - w * 0.28}L${x + w + 10} ${top - 12}Z`, roof)
}
const flag = (x, y, color) => p(`M${x} ${y}V${y - 34}`, 'none', 4) + p(`M${x} ${y - 34}q14 -7 28 0v16q-14 -7 -28 0Z`, color, 3)
const cloud = (x, y, s) => g(x, y, s, `<path d="M-40 10a16 16 0 0 1 8 -30a24 24 0 0 1 44 -6a18 18 0 0 1 26 18a12 12 0 0 1 -4 18Z" fill="#fff" opacity=".9"/>`)
const olive = (x, y, s) => g(x, y, s, p('M-5 0q3 -22 0 -34h10q-2 14 2 34Z', '#8a6444', 3) + c(-15, -42, 18, C.leaf, 3) + c(15, -44, 19, C.leaf, 3) + c(0, -60, 20, '#97a24c', 3))
const cypress = (x, y, s) => g(x, y, s, r(-3, -10, 6, 12, '#8a6444', 1, 3) + p('M0 -78q17 34 13 58q-4 12 -13 12t-13 -12q-4 -24 13 -58Z', C.leafDark, 3))

// ── Emblems, drawn in a -50..50 box ──
const lyre = (col = C.gold) =>
  line('M-13 -32V22M0 -34V22M13 -32V22', C.ink, 3) +
  p('M-30 -40q-10 26 4 44q8 10 4 22h44q-4 -12 4 -22q14 -18 4 -44q-8 2 -8 10q4 18 -6 28q-10 12 -8 22h-16q2 -10 -8 -22q-10 -10 -6 -28q0 -8 -8 -10Z', col) +
  r(-30, -36, 60, 8, col, 4) + r(-24, 24, 48, 15, col, 6)
const mask = (happy, col) =>
  p('M-30 -34q30 -14 60 0q6 42 -14 62q-16 14 -32 0q-20 -20 -14 -62Z', col) +
  p('M-20 -14q8 -8 15 1q-8 6 -15 -1ZM20 -14q-8 -8 -15 1q8 6 15 -1Z', C.ink, 0) +
  p(happy ? 'M-18 6q18 10 36 0q-3 22 -18 22t-18 -22Z' : 'M-16 24q3 -18 16 -18t16 18q-16 -9 -32 0Z', C.ink, 0) +
  line(happy ? 'M-22 -24q9 -7 17 -1M22 -24q-9 -7 -17 -1' : 'M-22 -21q10 0 16 -7M22 -21q-10 0 -16 -7', C.ink, 4)
const trident = (col = C.gold) =>
  line('M0 46V-20M-24 -36v12q0 16 24 16t24 -16v-12M0 -20V-40', C.ink, 13) + line('M0 46V-20M-24 -36v12q0 16 24 16t24 -16v-12M0 -20V-40', col, 6) +
  [[-24, -34], [0, -38], [24, -34]].map(([x, y]) => p(`M${x - 8} ${y}L${x} ${y - 14}L${x + 8} ${y}Z`, col, 3)).join('')
const owl = (col = '#9a6a2a') =>
  p('M-28 -38q10 10 28 8q18 2 28 -8q8 30 2 54q-6 26 -30 26t-30 -26q-6 -24 2 -54Z', col) +
  p('M-14 8q14 -8 28 0q2 24 -14 30q-16 -6 -14 -30Z', C.marble, 3) + line('M-6 16l6 5l6 -5M-6 26l6 5l6 -5', col, 3) +
  c(-12, -13, 12, '#fff', 3) + c(12, -13, 12, '#fff', 3) + c(-11, -13, 5, C.ink, 0) + c(11, -13, 5, C.ink, 0) + p('M-5 -5h10l-5 9Z', C.gold, 3)
const sandal = () =>
  p('M-16 -10q-26 -8 -32 -30q18 8 30 8q-12 -6 -14 -14q20 10 30 22Z', '#fff', 3) +
  p('M-18 -28h22q0 20 12 28q12 8 28 10q6 2 6 12h-68Z', C.gold) + r(-20, 22, 72, 10, '#a0622d', 4) + line('M-16 -12h20M-12 4h26', C.ink, 4)
const sphinx = () =>
  p('M-46 34q-4 -28 18 -30h24l8 38h-50Z', '#e3b566') + p('M2 34l4 -26h22l14 28h8v6h-48Z', '#e3b566') +
  p('M-12 -2q-30 -12 -30 -38q24 2 38 26Z', C.sea, 3) + p('M-8 10q-6 -46 22 -48q28 2 22 48q-8 4 -14 0v-14h-16v14q-8 4 -14 0Z', C.deep) +
  c(14, -14, 14, '#eac095', 3) + c(9, -15, 2.4, C.ink, 0) + c(19, -15, 2.4, C.ink, 0) + line('M10 -7q4 3 8 0', C.ink, 2.5) + line('M-6 -24h40', C.gold, 5)
const scroll = () =>
  p('M-26 -30h48v58h-48Z', '#fbe9c3') + line('M-14 -14h26M-14 -2h26M-14 10h16', '#b08b4c', 4) + r(-34, -40, 64, 13, '#f0d08e', 6) + r(-32, 26, 64, 13, '#f0d08e', 6)
const page = () => p('M-24 -38h32l16 16v60h-48Z', '#fff') + p('M8 -38v16h16', C.shade, 3) + line('M-14 -10h28M-14 4h28M-14 18h16', C.sea, 4)
const quill = () =>
  p('M34 -42q-44 4 -50 52l-6 12l12 -4q48 -8 44 -60Z', '#fff') + line('M-28 34q16 -44 54 -70', C.ink, 4) + p('M-40 40h40l-6 -16h-28Z', C.deep, 4)
const lamp = () =>
  p('M10 -14q14 -8 8 -30q18 14 10 30Z', C.red, 3) + p('M17 -14q6 -6 3 -16q8 8 4 16Z', C.gold, 0) +
  p('M-34 -6q10 -8 30 -6l34 -2q2 26 -30 32h-12q-20 -6 -22 -24Z', C.gold) + p('M-32 0q-20 -8 -12 10q4 10 20 6', 'none', 5) + r(-18, 24, 30, 10, C.gold, 3)
const staff = () =>
  p('M-48 36q18 -40 34 -18q16 -30 30 -8q18 -8 32 26Z', C.leaf) + line('M-22 40L16 -36', C.ink, 12) + line('M-22 40L16 -36', '#a0622d', 5) +
  p('M16 -36q-22 -10 -14 8M16 -36q22 2 10 -14q-8 -10 -20 0', 'none', 4) + p('M6 -14q-16 -6 -20 6q14 6 20 -6ZM10 -20q16 2 18 14q-16 0 -18 -14Z', C.leafDark, 3)
const tripod = () =>
  p('M-16 -30q-10 -8 0 -16M2 -30q-10 -10 2 -18M18 -30q-8 -8 0 -16', 'none', 4) + line('M-22 0L-34 42M22 0L34 42M0 4V42', C.ink, 11) + line('M-22 0L-34 42M22 0L34 42M0 4V42', C.gold, 4) +
  p('M-34 -22h68q-2 30 -34 30t-34 -30Z', C.gold) + p('M-18 -7q18 -14 36 0q-18 14 -36 0Z', '#fff', 3) + c(0, -7, 5, C.deep, 0)
const ship = () =>
  line('M0 18V-42', C.ink, 5) + p('M-26 -36h52q8 22 0 42h-52q8 -20 0 -42Z', '#fff') + p('M-21 -22h50M-21 -8h50', 'none', 0) + line('M-21 -23H28M-21 -8H28', C.red, 6) +
  p('M-46 4q4 14 14 14h62q10 0 14 -22q8 34 -14 42h-54q-20 -4 -22 -34Z', '#a0622d') + c(-28, 25, 4, '#fff', 3) + line('M-50 44q10 -8 20 0t20 0t20 0t20 0t20 0', C.sea, 6)
const helmet = () =>
  p('M-34 -6q-4 -42 34 -42q40 0 40 40l-8 4q-6 -26 -32 -26q-24 0 -26 24Z', C.red) +
  p('M-26 40q-6 -20 -4 -36q4 -28 28 -28q28 0 28 34v30q-14 2 -18 -6l-2 -20l10 -8q-10 -6 -20 0l-2 12l4 24q-12 4 -24 -2Z', C.gold) + line('M-14 -8q12 -8 28 0', C.goldDark, 4)
const star = (x, y, s, col = C.gold, w = 3) =>
  p(range(10).map((i) => { const [a, b] = polar(x, y, i % 2 ? s * 0.45 : s, i * 36 - 90); return `${i ? 'L' : 'M'}${f(a)} ${f(b)}` }).join('') + 'Z', col, w)
const muses = () => range(9).map((i) => { const [x, y] = polar(0, 0, 36, i * 40 - 90); return star(x, y, 10, C.gold, 2.5) }).join('') + g(0, 2, 0.5, lyre('#fff'))
const book = (col = C.wine) =>
  p('M-48 -24q26 -10 48 4q22 -14 48 -4v56q-26 -8 -48 4q-22 -12 -48 -4Z', col) +
  p('M-42 -30q24 -8 42 6v54q-18 -12 -42 -6Z', '#fff', 3) + p('M42 -30q-24 -8 -42 6v54q18 -12 42 -6Z', '#fff', 3)
const laurel = (rad, col, n = 7) =>
  [-1, 1].map((side) => range(n).map((i) => {
    const a = 90 + side * (14 + i * (132 / n)), [x, y] = polar(0, 0, rad, a)
    return g(f(x), f(y), 1, p('M0 0q9 -12 0 -24q-9 12 0 24Z', col, 2.5), side > 0 ? a - 180 + 20 : a - 20)
  }).join('')).join('')

// ── Pegasus for the carousel ──
const pegasus = (col) =>
  line('M0 -78V52', C.goldDark, 5) + p('M-24 0l-8 28h9l8 -22ZM18 0l12 24h-9l-12 -20Z', col, 3) +
  p('M-28 -14q22 -10 40 -4l10 -22q4 -8 12 -6l14 10q4 8 -6 10l-8 -2q-2 22 -10 30q-24 14 -48 2q-10 -8 -4 -18Z', col, 3) +
  p('M-28 -12q-14 2 -12 20q8 -2 14 -10Z', C.gold, 3) + p('M18 -42q-14 6 -14 24q10 -4 16 -14Z', C.gold, 3) +
  p('M-2 -10q-24 -6 -26 -32q18 4 34 22Z', '#fff', 3) + c(32, -38, 2.2, C.ink, 0)

// ── Attractions (400 x 300, standing on y = 252) ──
// flat: the plain picture. live: parts that move get a class. solid: only what stands still, for the 2.5D thickness.
let mode = 'flat'
const moves = (cls, body) => (mode === 'flat' ? body : mode === 'live' ? `<g class="${cls}">${body}</g>` : '')
const flatOnly = (body) => (mode === 'flat' ? body : '')
const A = {
  'story-castle': () =>
    r(52, 108, 58, 142, '#efd9a6') + r(290, 108, 58, 142, '#efd9a6') +
    [52, 290].map((x) => range(3).map((i) => r(x - 4 + i * 23, 92, 18, 20, '#efd9a6', 2)).join('') + r(x - 4, 108, 66, 10, '#d3ab66', 2) +
      p(`M${x + 18} 172v-16a11 11 0 0 1 22 0v16Z`, C.gold) + line(`M${x + 8} 200h14M${x + 34} 218h14M${x + 10} 136h10`, '#d3ab66', 5)).join('') +
    moves('wave', flag(81, 92, C.red)) + moves('wave', flag(319, 92, C.red)) +
    temple(112, 246, 176, 96, C.blue, 4) + g(200, 112, 0.4, owl()) + g(200, 206, 0.62, book(C.red)) + line('M180 199h13M180 207h13M207 199h13M207 207h13', C.sea, 3),
  'plot-twist-coaster': () => {
    const hill = 'M18 236C70 236 70 92 122 92S168 226 214 226S300 220 300 150S212 92 212 156S268 232 384 214'
    return [[58, 196], [122, 100], [170, 206], [352, 226]].map(([x, y]) => column(x - 8, y, 16, 250 - y)).join('') +
      line(hill, C.ink, 22) + line(hill, C.red, 14) + line(hill, '#fbd9a8', 4) +
      `<path d="${hill}" fill="none" stroke="${C.ink}" stroke-width="22" stroke-dasharray="3 17" stroke-linecap="butt" opacity=".55"/>` +
      (mode === 'live' ? '<g class="cart">' : '') + (mode === 'solid' ? '' : g(mode === 'flat' ? 128 : 0, mode === 'flat' ? 74 : -23, mode === 'flat' ? 1 : 0.62, p('M-34 -8q-30 -8 -34 -34q22 12 40 12q-12 -8 -14 -18q26 12 34 34Z', '#fff', 3) +
        p('M-36 -16h60q22 0 22 20q0 8 -8 8h-66q-8 0 -8 -8Z', C.gold) + c(-20, 14, 8, C.deep, 3) + c(22, 14, 8, C.deep, 3) +
        c(-10, -28, 12, '#eac095', 3) + p('M-23 -30a13 13 0 0 1 26 0Z', C.teal, 3) + c(14, -28, 12, '#b97f54', 3) + p('M1 -30a13 13 0 0 1 26 0Z', C.violet, 3), mode === 'flat' ? 6 : 0)) + (mode === 'live' ? '</g>' : '') +
      moves('wave', flag(296, 102, C.teal))
  },
  'mystery-manor': () =>
    flatOnly(c(322, 68, 32, '#fbdf95') + c(312, 60, 5, '#ecd27f', 0) + c(332, 78, 7, '#ecd27f', 0)) +
    r(74, 120, 70, 130, '#5d7590') + r(258, 136, 66, 114, '#5d7590') + p('M60 122l49 -66l49 66Z', '#24384c') + p('M246 138l45 -50l45 50Z', '#24384c') +
    r(140, 96, 122, 154, '#7389a3') + p('M124 100l20 -44h114l20 44Z', '#24384c') +
    [[92, 140], [274, 156]].map(([x, y]) => p(`M${x} ${y + 36}v-20a16 16 0 0 1 32 0v20Z`, C.gold) + line(`M${x + 16} ${y + 2}v34M${x} ${y + 18}h32`, C.ink, 3)).join('') +
    moves('blink', p('M160 140q20 -22 40 0q-20 20 -40 0ZM204 140q20 -22 40 0q-20 20 -40 0Z', C.gold) + c(181, 140, 6, C.ink, 0) + c(223, 140, 6, C.ink, 0)) +
    column(156, 184, 14, 62) + column(232, 184, 14, 62) + r(144, 168, 114, 12, C.marble) +
    p('M180 250v-38a21 21 0 0 1 42 0v38Z', '#15303b') + c(201, 216, 8, C.gold, 0) + p('M197 220h8l4 20h-16Z', C.gold, 0) +
    g(352, 226, 0.56, sphinx()) + r(318, 246, 72, 8, C.marble, 2, 3),
  'poetry-carousel': () =>
    r(184, 104, 32, 130, '#f3cf8f') + line('M200 110v120', C.pink, 6) +
    moves('bob', g(104, 186, 0.86, pegasus('#fff'))) + moves('bob b2', g(200, 194, 0.95, pegasus('#9cc5c3'))) + moves('bob b3', g(298, 186, 0.86, pegasus('#fbdf95'))) +
    e(200, 244, 158, 16, C.marble) + p('M42 244v8q0 18 158 18t158 -18v-8q0 16 -158 16t-158 -16Z', C.pink) +
    p('M36 104q80 -62 164 -68q84 6 164 68Z', '#fff') +
    p('M36 104q80 -62 164 -68q-68 22 -98 68ZM168 104q8 -44 32 -68q24 24 32 68ZM298 104q-30 -46 -98 -68q84 6 164 68Z', C.pink, 3) +
    p('M36 104h328v10q-13 18 -27 0q-14 18 -27 0q-14 18 -28 0q-13 18 -27 0q-14 18 -27 0q-14 18 -28 0q-13 18 -27 0q-14 18 -27 0q-14 18 -28 0q-13 18 -27 0q-14 18 -27 0q-13 18 -28 0Z', C.gold, 3) +
    g(200, 20, 0.44, lyre()),
  'treasure-island': () =>
    flatOnly(e(200, 250, 186, 30, C.sea, 0)) + moves('rock', g(318, 176, 1.05, ship())) + p('M34 254q30 -58 132 -60q92 2 122 56q-60 18 -130 18t-124 -14Z', C.sand) + line('M74 246q14 -6 26 0M214 250q16 -6 28 0', C.sandDark, 5) +
    p('M84 208q-2 -56 18 -96l12 4q-16 42 -12 90Z', '#a0622d') +
    p('M106 114q-50 -26 -72 8q34 -8 72 -8ZM106 114q-40 2 -46 46q22 -30 46 -46ZM106 114q2 -50 48 -52q-28 22 -48 52ZM106 114q44 -14 66 22q-32 -20 -66 -22ZM106 114q-20 -44 -60 -32q36 6 60 32Z', C.leaf, 3) +
    c(102, 122, 7, '#8a6444', 3) + c(116, 122, 7, '#8a6444', 3) +
    g(264, 196, 0.8, trident(), 12) +
    p('M146 190q2 -30 46 -30t46 30Z', '#a0622d') + p('M150 192q6 -16 18 -10q8 -14 22 -4q14 -10 22 4q16 -4 20 10Z', C.gold, 3) + g(174, 172, 0.34, scroll(), -18) + g(208, 172, 0.34, scroll(), 16) +
    r(144, 192, 96, 48, '#b8743a', 4) + line('M160 194v44M224 194v44', C.gold, 7) + r(181, 186, 22, 22, C.gold, 4, 3) + c(192, 196, 3.5, C.ink, 0),
  'drama-theater': () =>
    range(4).map((i) => p(`M${14 + i * 26} 250a${186 - i * 26} ${176 - i * 26} 0 0 1 ${372 - i * 52} 0Z`, i % 2 ? '#f6e3bd' : C.marble)).join('') +
    [-58, -30, 30, 58].map((a) => { const [x1, y1] = polar(200, 250, 100, a - 90), [x2, y2] = polar(200, 250, 178, a - 90); return line(`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`, C.shade, 6) }).join('') +
    r(110, 142, 180, 104, '#15303b') + p('M110 142h62q-4 60 -46 98h-16ZM290 142h-62q4 60 46 98h16Z', C.red) + line('M128 150q0 40 -8 70M146 150q0 36 -18 66M272 150q0 40 8 70M254 150q0 36 18 66', '#a8480f', 4) +
    column(96, 136, 16, 108) + column(288, 136, 16, 108) + r(80, 118, 240, 16, C.marble) + p('M76 118L200 66L324 118Z', C.amber) + r(72, 240, 256, 18, C.marble) +
    moves('rock', g(176, 176, 0.66, mask(true, C.gold), -8)) + moves('rock b2', g(226, 188, 0.66, mask(false, '#8fbcbc'), 8)) + star(200, 98, 13, '#fff'),
}
const SKY = {
  'story-castle': ['#bcd6d4', '#a9ad5c'], 'plot-twist-coaster': ['#fbdcae', '#b4b565'], 'mystery-manor': ['#7f95a8', '#6f7d4a'],
  'poetry-carousel': ['#f9e2bb', '#a9ad5c'], 'treasure-island': ['#cfe3d6', '#3c8391'], 'drama-theater': ['#f7d79a', '#b4b565'],
}
const NAMES = {
  'story-castle': 'Story Castle', 'plot-twist-coaster': 'Plot Twist Roller Coaster', 'mystery-manor': 'Mystery Manor',
  'poetry-carousel': 'Poetry Carousel', 'treasure-island': 'Treasure Island', 'drama-theater': 'Drama Theater',
}
for (const [key, draw] of Object.entries(A)) {
  const [sky, ground] = SKY[key]
  save(`attractions/${key}.svg`, 400, 300,
    `<rect width="400" height="300" fill="${sky}"/>${cloud(70, 48, 0.8)}${cloud(268, 34, 0.6)}<path d="M0 236q100 -22 200 -8t200 -2v74H0Z" fill="${ground}"/>` + draw(), NAMES[key])
}

// ── Kingdom map (1200 x 640) ──
const PLACES = { 'story-castle': [430, 14, 0.92], 'plot-twist-coaster': [80, 104, 0.82], 'mystery-manor': [836, 92, 0.78], 'poetry-carousel': [214, 330, 0.8], 'treasure-island': [858, 356, 0.8], 'drama-theater': [530, 316, 0.84] }
const road = 'M600 250C500 300 330 250 270 330S300 560 380 566S600 600 690 566S800 540 900 556M600 250C700 320 900 260 980 300M690 566C720 480 640 330 600 250'
save('kingdom-map.svg', 1200, 640,
  `<rect width="1200" height="640" fill="#3c7d8a"/>` +
  range(26).map((i) => line(`M${(i * 197) % 1180} ${(i * 83) % 630 + 8}q8 -7 16 0t16 0`, '#79aeb1', 4)).join('') +
  `<path d="M60 250C90 110 260 70 380 60S560 -14 690 8S1010 40 1110 130S1190 330 1150 450S1080 600 930 606S640 640 430 628S120 600 80 480S30 380 60 250Z" fill="#79aeb1"/>` +
  `<path d="M82 256C110 130 270 92 390 82S570 10 686 30S996 60 1090 144S1166 330 1128 444S1060 580 926 586S640 618 436 606S140 580 102 472S54 376 82 256Z" fill="${C.sand}" ${S(5)}/>` +
  `<path d="M104 262C130 146 280 112 396 102S574 34 682 50S984 80 1070 158S1142 330 1106 434S1046 556 920 562S640 594 442 584S162 556 126 462S80 374 104 262Z" fill="#b9bb6a"/>` +
  `<path d="M150 330q80 -60 190 -20t150 110q-150 60 -300 10ZM720 200q150 -60 300 20q-40 90 -190 70Z" fill="#cbc97f"/>` +
  line(road, '#b08a4a', 30) + line(road, C.sand, 22) +
  [[410, 178, 0.8], [790, 120, 0.9], [160, 420, 0.8], [560, 344, 0.6], [1080, 340, 0.6], [822, 400, 0.7], [470, 320, 0.7]].map((a) => olive(...a)).join('') +
  [[392, 240, 0.7], [812, 236, 0.8], [846, 250, 0.65], [196, 452, 0.8], [538, 590, 0.6], [1052, 356, 0.5]].map((a) => cypress(...a)).join('') +
  Object.entries(PLACES).map(([key, [x, y, s]]) => `<g id="${key}" transform="translate(${x} ${y}) scale(${s})">${e(200, 254, 178, 22, '#949b4d', 0)}${A[key]()}</g>`).join('') +
  cloud(140, 90, 1) + cloud(1080, 70, 1.2), 'Map of Litera Kingdom')

// ── 2.5D kingdom for the dashboard: a floating island with buildings that have real thickness ──
// Each building is its own file, so the page can place, lift and link it. Opening a file with
// #still at the end (castle.svg#still) stops its motion.
const MOTION = `<style>@media (prefers-reduced-motion:no-preference){` +
  `#still:not(:target) .wave{animation:wave 2.6s ease-in-out infinite alternate}#still:not(:target) .bob{animation:bob 2.4s ease-in-out infinite alternate}` +
  `#still:not(:target) .b2{animation-delay:-1.2s}#still:not(:target) .b3{animation-delay:-2s}#still:not(:target) .rock{animation:rock 3.4s ease-in-out infinite alternate}` +
  `#still:not(:target) .blink{animation:blink 6s linear infinite}#still:not(:target) .cart{animation:ride 11s linear infinite}#still:not(:target) .fall{animation:fall 1.6s linear infinite}}` +
  `.wave{transform-box:fill-box;transform-origin:0 100%}.rock{transform-box:fill-box;transform-origin:50% 90%}.blink{transform-box:fill-box;transform-origin:50% 50%}` +
  `.cart{offset-path:path('M18 236C70 236 70 92 122 92S168 226 214 226S300 220 300 150S212 92 212 156S268 232 384 214');offset-distance:24%}` +
  `@keyframes wave{to{transform:skewY(7deg) scaleX(.86)}}@keyframes bob{from{transform:translateY(5px)}to{transform:translateY(-8px)}}@keyframes rock{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}` +
  `@keyframes blink{0%,91%,97%,100%{transform:scaleY(1)}94%{transform:scaleY(.08)}}@keyframes fall{to{stroke-dashoffset:-60}}` +
  `@keyframes ride{0%{offset-distance:0%;opacity:0}4%{opacity:1}32%{offset-distance:20%}46%{offset-distance:46%}62%{offset-distance:72%}78%{offset-distance:97%;opacity:1}82%,100%{offset-distance:100%;opacity:0}}</style>`
const scene = (name, box, body, title) =>
  writeFileSync(new URL(`kingdom/${name}.svg`, OUT),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img"><title>${title}</title>${MOTION}<g id="still" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>\n`)
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')

const SIDE = {
  'story-castle': ['#b99659', '#8a6a38'], 'plot-twist-coaster': ['#9c4413', '#6d2c0d'], 'mystery-manor': ['#3f566f', '#22354a'],
  'poetry-carousel': ['#a5462f', '#74301f'], 'treasure-island': ['#b98d4b', '#86602c'], 'drama-theater': ['#b9a36c', '#86723f'],
}
for (const [key, draw] of Object.entries(A)) {
  mode = 'solid'
  // The building's outline in one colour, stacked behind it to make the thickness.
  const solid = draw().replace(/ opacity="[^"]*"/g, '').replace(/fill="(?!none)[^"]*"/g, 'fill="currentColor"').replace(/stroke="[^"]*"/g, 'stroke="currentColor"')
  mode = 'live'
  const steps = 13, at = (i) => `x="${f(i * 2)}" y="${f(i * -1.25)}"`
  scene(key, '-14 -34 456 322',
    `<ellipse cx="226" cy="254" rx="206" ry="25" fill="#3f4d1f" opacity=".32"/><defs><g id="s">${solid}</g></defs><use href="#s" ${at(steps + 1.4)} color="${C.ink}"/>` +
    range(steps).map((i) => `<use href="#s" ${at(steps - i)} color="${mix(SIDE[key][1], SIDE[key][0], i / (steps - 1))}"/>`).join('') + draw(), NAMES[key])
  mode = 'flat'
}

const pts = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('')
/** Grass on top, and rock facets underneath, lit from the left. */
const island = ({ cx, cy, rx, ry, depth }, onTop, fall) => {
  const at = (deg, k = 1) => {
    const t = (deg * Math.PI) / 180, n = k * (1 + 0.012 * Math.sin(3 * t + 1) + 0.014 * Math.sin(5 * t + 2) + 0.008 * Math.sin(11 * t))
    const square = (v) => Math.sign(v) * Math.abs(v) ** 0.74 // fuller corners than an ellipse, so the buildings fit
    return [cx + rx * n * square(Math.cos(t)), cy + ry * n * square(Math.sin(t))]
  }
  const ring = (k) => pts(range(90).map((i) => at(i * 4, k))) + 'Z'
  const rim = range(25).map((i) => at(-6 + i * 8)), under = (i) => Math.sin((Math.PI * i) / 24)
  const jag = (i, s) => Math.sin(i * 2.4 + s) * 0.5 + Math.sin(i * 5.1 + s) * 0.5
  const mid = rim.map(([x, y], i) => [cx + (x - cx) * 0.9, y + depth * (0.18 + 0.42 * under(i) + 0.08 * jag(i, 1))])
  const low = rim.map(([x, y], i) => [cx + (x - cx) * (0.66 + 0.04 * jag(i, 4)), y + depth * (0.2 + 0.78 * under(i) + 0.15 * jag(i, 2))])
  const tier = (top, bottom, light, dark) => range(24).map((i) => {
    const tone = Math.min(1, Math.max(0, 1 - i / 24 + (i % 2 ? 0.14 : -0.1))), col = mix(light, dark, tone)
    return `<path d="${pts([top[i], top[i + 1], bottom[i + 1], bottom[i]])}Z" fill="${col}" stroke="${col}" stroke-width="1.5"/>`
  }).join('')
  const shape = pts([...rim, ...[...low].reverse()]) + 'Z'
  return `<path d="${shape}" fill="${C.ink}" ${S(9)}/><path d="${ring(1)}" fill="${C.ink}" ${S(9)}/>` +
    tier(mid, low, '#b98b58', '#5f3e27') + tier(rim, mid, '#d8aa70', '#855a37') + (fall ?? '') +
    `<path d="${ring(1)}" fill="#6d7a33" transform="translate(0 13)"/><path d="${ring(1)}" fill="#b4b95f"/><path d="${ring(0.9)}" fill="#c3c770"/>` + onTop
}
const path3 = (d, w = 26) => line(d, '#8f7138', w + 4).replace('<path', '<path transform="translate(0 5)"') + line(d, '#f1d9a4', w)
const tree = (x, y, s, kind) => `<ellipse cx="${x + 12 * s}" cy="${y + 2}" rx="${30 * s}" ry="${8 * s}" fill="#3f4d1f" opacity=".3"/>` + kind(x, y, s)
const pond = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#6d7a33"/><ellipse cx="${x}" cy="${y + 5}" rx="${rx - 4}" ry="${ry - 5}" fill="${C.sea}"/>` +
  range(5).map((i) => line(`M${f(x - rx * 0.7 + i * rx * 0.3)} ${f(y + (i % 2 ? 12 : -ry * 0.5))}q7 -6 14 0t14 0`, '#8fc0c0', 3.5)).join('')
/** Water running from the pond over the edge. */
const falls = (x, top, w, h) => `<path d="M${x - w / 2} ${top}h${w}l-5 ${h}q${-(w / 2 - 5)} 16 ${-(w - 10)} 0Z" fill="#5fa3ad"/>` +
  range(4).map((i) => `<path class="fall" d="M${f(x - w / 2 + 10 + i * ((w - 20) / 3))} ${top}v${h - 6}" fill="none" stroke="#e9f7f5" stroke-width="5" stroke-dasharray="${16 + i * 4} ${44 - i * 4}"/>`).join('') +
  range(5).map((i) => c(f(x - w / 2 + 4 + i * ((w - 8) / 4)), top + h + (i % 2 ? 7 : 1), 13 + (i % 2) * 4, '#fff', 0)).join('')

scene('island', '0 0 1200 790', island({ cx: 600, cy: 345, rx: 560, ry: 215, depth: 190 },
  path3('M600 250C560 330 360 290 300 330S330 450 440 462S760 470 840 410S980 330 920 262M600 250C640 330 700 350 760 438M600 250C500 270 340 290 250 262') +
  pond(915, 462, 168, 46) + `<path d="M872 488L862 548Q900 560 938 538L934 486Z" fill="${C.sea}"/>` +
  [[436, 206, 0.75], [770, 206, 0.8], [124, 356, 0.8], [1090, 340, 0.75], [446, 396, 0.6], [742, 384, 0.62]].map((a) => tree(...a, olive)).join('') +
  [[418, 248, 0.6], [790, 244, 0.65], [154, 388, 0.75], [1062, 374, 0.6], [470, 530, 0.6], [736, 528, 0.6], [760, 516, 0.5]].map((a) => tree(...a, cypress)).join(''),
  falls(900, 548, 74, 128)), 'The floating island of Litera Kingdom')
scene('island-tall', '0 0 760 1270', island({ cx: 380, cy: 590, rx: 350, ry: 500, depth: 170 },
  path3('M380 190V1030M380 300H200M380 300H560M380 640H200M380 640H560M380 970H200M380 970H560', 30) +
  pond(548, 968, 152, 60) + `<path d="M520 1016L516 1074Q548 1090 584 1070L580 1012Z" fill="${C.sea}"/>` +
  [[380, 172, 0.8], [84, 470, 0.7], [690, 470, 0.7], [380, 480, 0.62]].map((a) => tree(...a, olive)).join('') +
  [[344, 160, 0.6], [416, 160, 0.6], [380, 800, 0.7], [60, 780, 0.7], [704, 780, 0.7]].map((a) => tree(...a, cypress)).join(''),
  falls(550, 1074, 68, 110)), 'The floating island of Litera Kingdom')

// Clouds: a lit top over a shaded copy of itself.
const puffs = (list, h) => [['#9db6ea', 15], ['#cfdcf8', 7], ['#ffffff', 0]].map(([col, dy]) =>
  `<g fill="${col}" transform="translate(0 ${dy})">${list.map(([x, y, rad]) => `<circle cx="${x}" cy="${y}" r="${rad}"/>`).join('')}${h}</g>`).join('')
scene('cloud', '0 0 320 170', puffs([[62, 104, 38], [116, 76, 52], [184, 66, 56], [244, 96, 44], [278, 118, 24], [36, 122, 22]], '<rect x="30" y="100" width="256" height="42" rx="21"/>'), 'Cloud')
scene('title-cloud', '0 0 900 330', puffs(
  [[92, 170, 70], [172, 104, 78], [282, 84, 76], [392, 66, 60], [490, 72, 66], [604, 84, 78], [716, 102, 80], [806, 168, 72], [150, 222, 66], [270, 238, 62], [400, 244, 60], [520, 244, 62], [640, 236, 64], [752, 220, 66]],
  '<rect x="90" y="96" width="720" height="150" rx="60"/>'), 'Cloud')

// ── Level pictures for the sample stories ──
const starry = (n) => range(n).map((i) => star((i * 137) % 390 + 5, (i * 71) % 130 + 8, 2 + (i % 3) * 1.8, C.gold, 0)).join('')
const wingL = (side) => `<g transform="scale(${side} 1)">` + p('M6 -6q24 -40 78 -42q-8 14 -18 18q14 0 20 -2q-10 16 -24 18q10 2 16 0q-12 16 -28 14q-24 10 -44 4Z', '#fff6dc', 3.5) + line('M22 -14q22 -18 44 -22M24 -6q20 -8 38 -8', C.sandDark, 3) + '</g>'
save('levels/icarus.svg', 400, 300,
  `<rect width="400" height="300" fill="#f7cf85"/>` + range(16).map((i) => { const [x1, y1] = polar(292, 78, 58, i * 22.5), [x2, y2] = polar(292, 78, i % 2 ? 78 : 92, i * 22.5); return line(`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`, C.gold, 7) }).join('') +
  c(292, 78, 46, C.gold) + c(292, 78, 33, '#f7c65a', 0) + cloud(74, 70, 1) + cloud(350, 180, 0.7) +
  `<path d="M0 214q50 -12 100 0t100 0t100 0t100 0v86H0Z" fill="${C.sea}"/>` + range(9).map((i) => line(`M${20 + (i * 97) % 350} ${232 + (i * 23) % 56}q8 -6 16 0t16 0`, '#8fc0c0', 4)).join('') +
  r(26, 150, 46, 112, C.marble) + range(3).map((i) => r(22 + i * 19, 138, 15, 16, C.marble, 2)).join('') + p('M42 196v-12a8 8 0 0 1 16 0v12Z', C.deep, 3) + p('M8 264q40 -22 92 0Z', '#8a7a50') +
  g(176, 150, 1.12, wingL(1) + wingL(-1) + p('M-9 18l-8 40h9l8 -30l8 30h9l-8 -40Z', '#d9a273', 3) + p('M-14 -8q14 -8 28 0l4 36h-36Z', C.red, 3) + c(0, -24, 13, '#d9a273', 3) + p('M-14 -25q-1 -16 14 -16t14 16q-12 -8 -28 0Z', '#5b3a22', 3), 14) +
  [[214, 206, 20], [236, 190, -30], [196, 232, 60]].map(([x, y, a]) => g(x, y, 0.5, p('M0 22q-12 -22 0 -44q12 22 0 44Z', '#fff6dc', 5), a)).join(''), 'The Wings of Icarus')
save('levels/persephone.svg', 400, 300,
  `<rect width="400" height="300" fill="#f9e2bb"/><path d="M0 0h200v300H0Z" fill="#15303b"/>` + `<g clip-path="url(#n)">${starry(40)}</g><clipPath id="n"><rect width="196" height="300"/></clipPath>` +
  line('M60 300V150M60 190L26 156M60 172L92 138M26 156L14 128M92 138L104 108', C.ink, 13) + line('M60 300V150M60 190L26 156M60 172L92 138M26 156L14 128M92 138L104 108', '#8fa3a8', 6) +
  olive(346, 246, 1.35) + `<path d="M200 246q60 -18 200 -6v60H200Z" fill="${C.leaf}"/><path d="M0 256q90 -14 200 -8v52H0Z" fill="#24505e"/>` + line('M200 0V300', C.gold, 5) +
  g(200, 150, 1, p('M-22 -78l-8 -30l18 12l12 -18l12 18l18 -12l-8 30Z', C.red) + c(0, 0, 84, C.red) + p('M-62 -26q62 -42 124 0q14 48 -18 76q-44 22 -88 0q-32 -28 -18 -76Z', '#fbe3c0') +
    [[-34, -18], [0, -28], [34, -18], [-44, 12], [-16, 6], [16, 6], [44, 12], [-28, 36], [0, 34], [28, 36]].map(([x, y]) => g(x, y, 1, p('M0 -14q13 12 10 20q-10 10 -20 0q-3 -8 10 -20Z', '#b02d1c', 3) + c(-3, 2, 2.4, '#f7b7a0', 0))).join('')) +
  [[262, 262, C.gold], [300, 276, '#fff'], [238, 284, C.red], [376, 280, C.gold]].map(([x, y, col]) => line(`M${x} ${y}v22`, C.leafDark, 4) + range(5).map((i) => { const [a, b] = polar(x, y, 8, i * 72 - 90); return c(f(a), f(b), 6, col, 2.5) }).join('') + c(x, y, 4.5, C.goldDark, 2)).join(''), 'Persephone and the Six Seeds')
save('levels/arachne.svg', 400, 300,
  `<rect width="400" height="300" fill="#24505e"/>` + starry(26) + (() => {
    const [cx, cy] = [200, 128], spokes = range(12).map((i) => i * 30 + 8)
    return spokes.map((a) => { const [x, y] = polar(cx, cy, 240, a); return line(`M${cx} ${cy}L${f(x)} ${f(y)}`, '#f3e8cd', 2.5) }).join('') +
      [26, 52, 80, 110, 142, 178].map((rad) => `<path d="${spokes.map((a, i) => { const [x, y] = polar(cx, cy, rad, a), [mx, my] = polar(cx, cy, rad * 0.86, a + 15), [nx, ny] = polar(cx, cy, rad, a + 30); return `${i ? '' : `M${f(x)} ${f(y)}`}Q${f(mx)} ${f(my)} ${f(nx)} ${f(ny)}` }).join('')}" fill="none" stroke="#f3e8cd" stroke-width="2.5"/>`).join('')
  })() +
  column(34, 40, 30, 222) + column(336, 40, 30, 222) + r(14, 18, 372, 20, C.marble) + r(10, 258, 380, 24, C.marble) +
  [-1, 1].map((s) => `<g transform="translate(200 128) scale(${s} 1)">` + ['M16 -10Q50 -44 64 -14', 'M20 0Q58 -18 76 16', 'M20 10Q54 8 68 44', 'M14 18Q36 30 42 62'].map((d) => line(d, C.ink, 9) + line(d, C.gold, 4)).join('') + '</g>').join('') +
  e(200, 148, 27, 32, C.gold) + p('M200 124l10 14l-10 14l-10 -14ZM200 154l7 9l-7 9l-7 -9Z', C.red, 3) + c(200, 108, 18, C.gold) + c(193, 106, 3.4, C.ink, 0) + c(207, 106, 3.4, C.ink, 0) + line('M194 115q6 5 12 0', C.ink, 3) +
  [[90, C.red], [128, C.teal], [272, C.leaf], [310, C.amber]].map(([x, col]) => r(x - 13, 228, 26, 30, col, 5) + r(x - 17, 220, 34, 9, C.marble, 3, 3) + r(x - 17, 252, 34, 9, C.marble, 3, 3) + line(`M${x - 9} 238h18M${x - 9} 246h18`, '#fff6dc', 2.5)).join(''), 'The Weaver Who Challenged a Goddess')

// ── Rank badges: the medallion gains parts as the rank rises ──
const METAL = [null, ['#d99a66', '#a9683a'], ['#d9dccb', '#8d9788'], ['#f7c84a', C.goldDark], ['#4f8f9b', '#15303b'], ['#e2761f', C.wine]]
const ranks = [
  ['Mortal Reader', page, 1], ['Scroll Bearer', scroll, 1], ['Apprentice Scribe', quill, 1],
  ['Keeper of the Lamp', lamp, 2], ['Wandering Rhapsode', staff, 2], ['Lyric Poet', lyre, 2],
  ['Voice of Delphi', tripod, 3], ['Argonaut of Tales', ship, 3], ['Master Tragedian', () => mask(false, '#fff'), 3],
  ['Epic Hero', helmet, 4], ['Chosen of the Muses', muses, 4], ['Homeric Legend', () => book(C.deep) + g(0, -38, 0.9, star(0, 0, 17)) + line('M-32 -14h20M-32 -3h18M32 -14h-20M32 -3h-18', C.goldDark, 3), 5],
]
const wing = (side, col) => g(side * 60, 4, 1, `<g transform="scale(${side} 1)">` +
  p('M0 22q40 4 56 -22q-14 2 -20 0q18 -8 22 -28q-14 6 -22 4q14 -10 14 -30q-38 14 -50 38Z', col) + line('M10 10q16 -2 26 -10M10 -2q12 -6 22 -20', C.ink, 3) + '</g>')
ranks.forEach(([title, emblem, tier], i) => {
  const step = i < 9 ? i % 3 : i - 9
  const [light, dark] = METAL[tier]
  const face = tier >= 4 ? (tier === 5 ? '#fbdf95' : '#15303b') : tier === 3 ? '#fff6dc' : '#fffaed'
  const sides = 12
  const rim = range(sides * 2).map((k) => { const [x, y] = polar(0, 0, k % 2 ? 66 : 73, (k * 360) / (sides * 2)); return `${k ? 'L' : 'M'}${f(x)} ${f(y)}` }).join('') + 'Z'
  const body =
    (tier >= 4 ? wing(-1, tier === 5 ? C.gold : '#fff') + wing(1, tier === 5 ? C.gold : '#fff') : '') +
    (tier === 2 || tier === 3 ? laurel(80, tier === 3 ? C.leaf : '#9aa27c', 6 + step) : '') +
    (tier >= 3 ? p(rim, dark) : c(0, 0, 68, dark)) + c(0, 0, 61, light) + c(0, 0, 50, face, 4) +
    g(0, 0, 0.78, emblem()) +
    range(step + 1).map((k) => star((k - step / 2) * 22, 70, 11, tier >= 4 ? C.gold : '#fff')).join('') +
    (tier === 5 ? p('M-26 -64l-5 -26l17 11l14 -19l14 19l17 -11l-5 26Z', C.gold) + c(0, -74, 5, C.red, 2.5) : '')
  save(`ranks/${i + 1}.svg`, 240, 200, g(120, 106, 1, body), title)
})
save('ranks/book.svg', 120, 96, g(60, 50, 1.14, book(C.wine)), 'Legend book: show the book number on top')

// ── Achievement badges ──
const badge = (color, emblem) =>
  p('M-30 40l-16 52l22 -8l14 18l14 -50ZM30 40l16 52l-22 -8l-14 18l-14 -50Z', color) + c(0, 0, 66, C.gold) + c(0, 0, 54, color) + c(0, 0, 46, '#fffaf0', 3) + g(0, 0, 0.76, emblem)
for (const [key, name, color, em] of [
  ['story-castle', 'Owl of Athena', C.blue, owl()], ['plot-twist-coaster', 'Winged Sandals', C.red, sandal()],
  ['mystery-manor', 'Riddle of the Sphinx', C.violet, sphinx()], ['poetry-carousel', 'Lyre of Apollo', C.pink, lyre()],
  ['treasure-island', 'Trident of Poseidon', C.teal, trident()], ['drama-theater', 'Mask of Dionysus', C.amber, mask(true, '#f6c768')],
  ['literature-champion', 'Literature Champion', C.wine, laurel(40, C.leaf, 6) + g(0, 4, 0.62, p('M-28 -38h56q2 48 -28 50q-30 -2 -28 -50Z', C.gold) + p('M-28 -28q-22 -4 -18 14q4 14 24 14M28 -28q22 -4 18 14q-4 14 -24 14', 'none', 6) + r(-6, 10, 12, 20, C.gold) + r(-22, 28, 44, 12, C.gold, 3) + star(0, -16, 13, '#fff'))],
]) save(`badges/${key}.svg`, 180, 200, g(90, 76, 1, badge(color, em)), name)

// ── Avatars ──
const face = (skin, smile = 'M-9 20q9 9 18 0') =>
  r(-11, 30, 22, 30, skin, 6) + e(0, 6, 32, 36, skin) + e(-12, 4, 3.6, 5, C.ink, 0) + e(12, 4, 3.6, 5, C.ink, 0) + line('M-18 -7q6 -5 12 -1M18 -7q-6 -5 -12 -1', C.ink, 3) + line(smile, C.ink, 3.5) +
  `<circle cx="-20" cy="15" r="5" fill="#e2574c" opacity=".25"/><circle cx="20" cy="15" r="5" fill="#e2574c" opacity=".25"/>`
const robe = (col) => p('M-62 100q2 -44 46 -48q16 14 32 0q44 4 46 48Z', col) + p('M-30 56q36 10 66 44h-34q-24 -20 -44 -38Z', '#fff', 3)
const fringe = (hair) => p('M-34 2q-4 -40 34 -42q38 2 34 42q-8 -22 -24 -24q-22 4 -44 24Z', hair)
const longHair = (hair) => p('M-40 52q-12 -94 40 -94t40 94q-40 14 -80 0Z', hair)
const curls = (hair) => [[-32, -8], [-26, -24], [-10, -34], [10, -34], [26, -24], [32, -8]].map(([x, y]) => c(x, y, 13, hair, 3)).join('')
const av = {
  athena: ['#efd9a6', longHair('#5b3a22') + robe(C.blue) + face('#eac095') + fringe('#5b3a22') + p('M-38 -10q-2 -40 38 -42q40 2 38 42q-10 -18 -38 -18t-38 18Z', C.gold) + p('M-8 -50q8 -26 38 -10q-6 16 -24 18Z', C.red)],
  hermes: ['#f6c08a', robe(C.red) + face('#c98f62') + fringe('#3a2417') + p('M-42 -14q4 -32 42 -32t42 32q-42 -12 -84 0Z', C.gold) + p('M-36 -26q-24 -2 -26 -24q20 2 34 14ZM36 -26q24 -2 26 -24q-20 2 -34 14Z', '#fff', 3)],
  artemis: ['#93a9b5', longHair('#20222f') + robe(C.violet) + face('#a86f46') + fringe('#20222f') + p('M-13 -48a15 15 0 1 0 26 0a13 11 0 0 1 -26 0Z', '#fbdf95', 3)],
  apollo: ['#f7dda6', robe(C.amber) + curls('#e7b04a') + face('#f2cfa8') + fringe('#e7b04a') + range(7).map((i) => { const [x, y] = polar(0, 4, 48, 198 + i * 24); return star(f(x), f(y), 8, C.gold, 2.5) }).join('')],
  medusa: ['#bfdcd2', [[-38, 4], [-40, -20], [-26, -40], [0, -48], [26, -40], [40, -20], [38, 4]].map(([x, y], i) => line(`M${x * 0.5} ${y * 0.5}Q${x * 1.2} ${y * 0.6} ${x} ${y}`, C.ink, 15) + line(`M${x * 0.5} ${y * 0.5}Q${x * 1.2} ${y * 0.6} ${x} ${y}`, i % 2 ? C.leaf : C.leafDark, 9) + c(x, y, 8, i % 2 ? C.leaf : C.leafDark, 3) + c(x + 2, y - 1, 1.8, '#fff', 0)).join('') + robe(C.teal) + face('#b9d79a') + p('M-33 -2q2 -32 33 -32t33 32q-14 -16 -33 -16t-33 16Z', C.leafDark)],
  perseus: ['#c9d6cf', robe(C.deep) + face('#8d5a3a') + p('M-40 10q-6 -56 40 -56t40 56l-10 4q0 -28 -30 -28t-30 28Z', '#c3cede') + p('M-6 -60q6 -8 12 0v36h-12Z', C.red)],
  persephone: ['#f5cdb0', longHair('#a34a2a') + robe(C.pink) + face('#f2cfa8') + fringe('#a34a2a') + [[-28, -24], [-14, -36], [2, -40], [18, -35], [30, -22]].map(([x, y], i) => c(x, y, 8, [C.pink, '#fff', C.gold, '#fff', C.pink][i], 3) + c(x, y, 2.5, C.goldDark, 0)).join('')],
  odysseus: ['#9cc5c3', robe(C.leafDark) + curls('#4a3325') + face('#d9a273') + p('M-32 8q4 44 32 44t32 -44q-10 8 -14 8q-18 -8 -36 0q-4 0 -14 -8Z', '#4a3325') + line('M-7 23q7 5 14 0', '#fff', 4) + fringe('#4a3325') + line('M-35 -18q35 -14 70 0', C.sea, 7)],
}
for (const [name, [bg, body]] of Object.entries(av))
  save(`avatars/${name}.svg`, 200, 200, `<defs><clipPath id="a"><rect width="200" height="200"/></clipPath></defs><rect width="200" height="200" fill="${bg}"/><g clip-path="url(#a)">${g(100, 100, 1.1, body)}</g>`, name[0].toUpperCase() + name.slice(1))

console.log('Artwork written to public/')
