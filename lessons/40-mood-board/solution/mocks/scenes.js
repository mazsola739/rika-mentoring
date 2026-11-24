// The pictures of the pretend photo service, drawn in code: every "photo" is an SVG text built from
// gradients and simple shapes. A seeded random generator makes each picture come out exactly the same
// every time it is asked for, but two pictures of the same scene still differ a little.
// No imports: plain functions that return strings.

// The five color moods every scene comes in: a sky gradient, a sun, three layers from far to near, an accent.
export const MOOD_COLORS = {
  rose: { sky: ['#FFE4DA', '#F7A9BF'], sun: '#FFF6EA', layers: ['#EE8FB0', '#C66B9C', '#8E4C87'], accent: '#FFC9A8' },
  sky: { sky: ['#D8F1FF', '#86CBF0'], sun: '#FFF9DB', layers: ['#63B3DD', '#2F80B8', '#1A4E86'], accent: '#FFE07A' },
  amber: { sky: ['#FFE0A0', '#FF8A4C'], sun: '#FFF3CF', layers: ['#EE6A3F', '#B83E4C', '#6C2647'], accent: '#FFD36B' },
  mint: { sky: ['#EAFFF6', '#A6E8CF'], sun: '#FFFDF0', layers: ['#72CFA4', '#33A078', '#176A50'], accent: '#F7E58A' },
  dusk: { sky: ['#24164F', '#8A4AA8'], sun: '#FFD7A6', layers: ['#5E3088', '#3B1F66', '#1C1142'], accent: '#F5A3D3' },
}

const n = (v) => Math.round(v * 10) / 10 // shorter numbers, smaller SVG
const TAU = Math.PI * 2

// A small seeded random generator (mulberry32): the same text always gives the same numbers.
const seeded = (text) => {
  let state = 2166136261
  for (const ch of text) state = Math.imul(state ^ ch.charCodeAt(0), 16777619)
  state >>>= 0
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const range = (min, max) => min + next() * (max - min)
  return { next, range, int: (min, max) => Math.floor(range(min, max + 1)), pick: (list) => list[Math.floor(next() * list.length)] }
}

// Collects the gradients (<defs>) and the shapes of one picture.
const createPicture = (W, H, seed) => {
  const defs = []
  const body = []
  let count = 0
  const stops = (colors) =>
    colors
      .map((c, i) => {
        const [color, opacity = 1] = Array.isArray(c) ? c : [c]
        return `<stop offset="${n(i / (colors.length - 1))}" stop-color="${color}" stop-opacity="${opacity}"/>`
      })
      .join('')
  return {
    W,
    H,
    r: seeded(seed),
    add: (markup) => body.push(markup),
    // A gradient from top to bottom (or along x1,y1 → x2,y2); returns what goes into fill="".
    linear: (colors, [x1, y1, x2, y2] = [0, 0, 0, 1]) => {
      const id = `g${++count}`
      defs.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(colors)}</linearGradient>`)
      return `url(#${id})`
    },
    // A round gradient from the middle outwards; colors can be [color, opacity] pairs.
    radial: (colors, cx = 0.5, cy = 0.5) => {
      const id = `g${++count}`
      defs.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="0.75">${stops(colors)}</radialGradient>`)
      return `url(#${id})`
    },
    // width/height make the picture's size known to <img> and to canvas drawImage.
    toSvg: (outWidth) =>
      `<svg xmlns="http://www.w3.org/2000/svg" width="${outWidth}" height="${Math.round((outWidth * H) / W)}" viewBox="0 0 ${W} ${H}">` +
      `<defs>${defs.join('')}</defs>${body.join('')}</svg>`,
  }
}

// A wavy horizon line from left to right, as path commands (for hills and ridges).
const ridge = (p, baseY, height, step) => {
  let d = `M0 ${n(baseY)}`
  for (let x = step; x <= p.W + step; x += step) d += ` L${n(x)} ${n(baseY - p.r.range(0, height))}`
  return `${d} L${p.W + step} ${p.H} L0 ${p.H} Z`
}

const sea = (p, m) => {
  const { W, H, r } = p
  const horizon = H * 0.58
  const sunX = r.range(W * 0.25, W * 0.75)
  p.add(`<rect width="${W}" height="${horizon}" fill="${p.linear(m.sky)}"/>`)
  p.add(`<circle cx="${n(sunX)}" cy="${n(horizon - H * 0.07)}" r="${n(H * 0.2)}" fill="${m.sun}" opacity=".3"/>`)
  p.add(`<circle cx="${n(sunX)}" cy="${n(horizon - H * 0.07)}" r="${n(H * 0.11)}" fill="${m.sun}"/>`)
  p.add(`<rect y="${horizon}" width="${W}" height="${H - horizon}" fill="${p.linear([m.layers[0], m.layers[2]])}"/>`)
  for (let i = 0; i < 7; i++) {
    const w = H * 0.24 * (1 - i * 0.12)
    p.add(`<rect x="${n(sunX - w / 2)}" y="${n(horizon + 12 + i * 22)}" width="${n(w)}" height="6" rx="3" fill="${m.sun}" opacity=".55"/>`)
  }
  for (let i = 0; i < 11; i++) {
    const y = horizon + 40 + i * ((H - horizon - 40) / 11)
    const x = r.range(-100, W * 0.85)
    const len = r.range(120, 300)
    p.add(
      `<path d="M${n(x)} ${n(y)} q${n(len / 4)} -9 ${n(len / 2)} 0 t${n(len / 2)} 0" fill="none" stroke="${m.sky[0]}" stroke-width="4" stroke-linecap="round" opacity=".4"/>`,
    )
  }
  // a small sailboat
  const bx = r.range(W * 0.1, W * 0.85)
  const by = horizon + H * 0.05
  p.add(`<path d="M${n(bx)} ${n(by)} l46 0 l-8 12 l-32 0 z" fill="${m.layers[2]}"/>`)
  p.add(`<path d="M${n(bx + 22)} ${n(by - 4)} l0 -58 l26 54 z" fill="${m.sun}"/>`)
}

const mountains = (p, m) => {
  const { W, H, r } = p
  p.add(`<rect width="${W}" height="${H}" fill="${p.linear(m.sky)}"/>`)
  p.add(`<circle cx="${n(r.range(W * 0.2, W * 0.8))}" cy="${n(H * 0.26)}" r="${n(H * 0.09)}" fill="${m.sun}"/>`)
  const base = H * 0.66
  for (let x = -120; x < W + 60; x += r.range(150, 230)) {
    const w = r.range(260, 400)
    const top = r.range(H * 0.16, H * 0.36)
    const peak = x + w / 2
    const drop = base - top
    p.add(`<polygon points="${n(x)},${n(base)} ${n(peak)},${n(top)} ${n(x + w)},${n(base)}" fill="${m.layers[0]}"/>`)
    // a snow cap with a jagged lower edge
    const cap = [
      [peak, top],
      [peak + w * 0.12, top + drop * 0.24],
      [peak + w * 0.05, top + drop * 0.19],
      [peak, top + drop * 0.27],
      [peak - w * 0.05, top + drop * 0.18],
      [peak - w * 0.12, top + drop * 0.24],
    ]
    p.add(`<polygon points="${cap.map(([a, b]) => `${n(a)},${n(b)}`).join(' ')}" fill="#FFFFFF" opacity=".85"/>`)
  }
  p.add(`<path d="${ridge(p, H * 0.74, H * 0.12, 70)}" fill="${m.layers[1]}"/>`)
  p.add(`<path d="${ridge(p, H * 0.9, H * 0.08, 50)}" fill="${m.layers[2]}"/>`)
}

const pine = (x, y, h, color) => {
  let shapes = `<rect x="${n(x - h * 0.025)}" y="${n(y - h * 0.3)}" width="${n(h * 0.05)}" height="${n(h * 0.32)}" fill="${color}"/>`
  for (let k = 0; k < 3; k++) {
    const top = y - h + k * h * 0.24
    const bottom = top + h * 0.46
    const half = h * (0.15 + k * 0.06)
    shapes += `<polygon points="${n(x)},${n(top)} ${n(x + half)},${n(bottom)} ${n(x - half)},${n(bottom)}" fill="${color}"/>`
  }
  return shapes
}

const forest = (p, m) => {
  const { W, H, r } = p
  p.add(`<rect width="${W}" height="${H}" fill="${p.linear(m.sky)}"/>`)
  p.add(`<circle cx="${n(W * r.range(0.25, 0.75))}" cy="${n(H * 0.2)}" r="${n(W * 0.12)}" fill="${m.sun}" opacity=".9"/>`)
  const rows = [
    { y: H * 0.5, h: 170, color: m.layers[0], opacity: 0.55 },
    { y: H * 0.62, h: 230, color: m.layers[0], opacity: 1 },
    { y: H * 0.77, h: 320, color: m.layers[1], opacity: 1 },
    { y: H * 0.95, h: 440, color: m.layers[2], opacity: 1 },
  ]
  rows.forEach((row, i) => {
    let trees = ''
    for (let x = r.range(-40, 20); x < W + 60; x += row.h * r.range(0.3, 0.42)) {
      trees += pine(x, row.y + r.range(-14, 14), row.h * r.range(0.8, 1.15), row.color)
    }
    trees += `<rect y="${n(row.y)}" width="${W}" height="${n(H - row.y)}" fill="${row.color}"/>`
    p.add(`<g opacity="${row.opacity}">${trees}</g>`)
    // a band of mist between this row and the next one
    if (i < rows.length - 1) {
      p.add(`<rect y="${n(row.y - 70)}" width="${W}" height="110" fill="${p.linear([[m.sky[0], 0], [m.sky[0], 0.45], [m.sky[0], 0]])}"/>`)
    }
  })
}

const desert = (p, m) => {
  const { W, H, r } = p
  p.add(`<rect width="${W}" height="${H}" fill="${p.linear(m.sky)}"/>`)
  p.add(`<circle cx="${n(r.range(W * 0.3, W * 0.7))}" cy="${n(H * 0.46)}" r="${n(H * 0.17)}" fill="${m.sun}"/>`)
  const dunes = [
    [H * 0.62, m.layers[0]],
    [H * 0.76, m.layers[1]],
    [H * 0.9, m.layers[2]],
  ]
  for (const [y, color] of dunes) {
    const top =
      `M0 ${n(y)} C${n(W * r.range(0.15, 0.3))} ${n(y - H * r.range(0.08, 0.16))} ` +
      `${n(W * r.range(0.4, 0.55))} ${n(y + H * r.range(0.02, 0.08))} ${n(W * 0.7)} ${n(y - H * r.range(0.02, 0.07))} ` +
      `S${n(W * 0.95)} ${n(y - H * 0.04)} ${W} ${n(y - H * r.range(0, 0.05))}`
    p.add(`<path d="${top} L${W} ${H} L0 ${H} Z" fill="${color}"/>`)
    p.add(`<path d="${top}" fill="none" stroke="${m.sky[0]}" stroke-width="3" opacity=".45"/>`)
  }
  // three birds far away
  const bx = r.range(W * 0.15, W * 0.6)
  for (let i = 0; i < 3; i++) {
    const x = bx + i * 46
    const y = H * 0.24 + (i % 2) * 18
    p.add(`<path d="M${n(x)} ${n(y)} q10 -10 18 0 q8 -10 18 0" fill="none" stroke="${m.layers[2]}" stroke-width="3" stroke-linecap="round"/>`)
  }
}

const city = (p, m) => {
  const { W, H, r } = p
  const ground = H * 0.9
  p.add(`<rect width="${W}" height="${H}" fill="${p.linear(m.sky)}"/>`)
  p.add(`<circle cx="${n(r.range(W * 0.6, W * 0.85))}" cy="${n(H * 0.2)}" r="${n(H * 0.07)}" fill="${m.sun}"/>`)
  const rows = [
    { color: m.layers[0], min: 0.32, max: 0.6, lights: 0 },
    { color: m.layers[1], min: 0.24, max: 0.46, lights: 0.25 },
    { color: m.layers[2], min: 0.14, max: 0.34, lights: 0.5 },
  ]
  for (const row of rows) {
    for (let x = r.range(-40, 0); x < W; ) {
      const w = r.range(60, 130)
      const h = H * r.range(row.min, row.max)
      p.add(`<rect x="${n(x)}" y="${n(ground - h)}" width="${n(w)}" height="${n(h)}" fill="${row.color}"/>`)
      for (let wy = ground - h + 16; wy < ground - 24; wy += 28) {
        for (let wx = x + 12; wx < x + w - 18; wx += 22) {
          if (r.next() < row.lights) p.add(`<rect x="${n(wx)}" y="${n(wy)}" width="10" height="14" fill="${m.sun}" opacity=".85"/>`)
        }
      }
      x += w + r.range(-6, 10)
    }
  }
  p.add(`<rect y="${n(ground)}" width="${W}" height="${n(H - ground)}" fill="${m.layers[2]}"/>`)
}

const flowers = (p, m) => {
  const { W, H, r } = p
  p.add(`<rect width="${W}" height="${H}" fill="${p.linear(m.sky)}"/>`)
  const count = r.int(5, 7)
  const heads = []
  for (let i = 0; i < count; i++) {
    const x = W * (0.1 + (0.8 * (i + r.range(0.25, 0.75))) / count)
    const headX = x + r.range(-50, 50)
    const headY = H * r.range(0.22, 0.6)
    const midY = (H + headY) / 2
    p.add(
      `<path d="M${n(x)} ${H + 10} Q${n(x + r.range(-60, 60))} ${n(midY)} ${n(headX)} ${n(headY)}" fill="none" stroke="${m.layers[2]}" stroke-width="10" stroke-linecap="round"/>`,
    )
    const leafY = midY + r.range(0, 80)
    const angle = r.pick([-35, 35])
    p.add(
      `<ellipse cx="${n(x + angle * 1.4)}" cy="${n(leafY)}" rx="52" ry="18" fill="${m.layers[1]}" transform="rotate(${angle} ${n(x + angle * 1.4)} ${n(leafY)})"/>`,
    )
    heads.push({ x: headX, y: headY })
  }
  for (const head of heads) {
    const petals = r.int(5, 8)
    const size = r.range(55, 85)
    const color = r.pick([m.layers[0], m.accent, m.sun])
    const turn = r.range(0, TAU)
    for (let k = 0; k < petals; k++) {
      const a = turn + (k * TAU) / petals
      const cx = head.x + Math.cos(a) * size * 0.75
      const cy = head.y + Math.sin(a) * size * 0.75
      p.add(
        `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(size * 0.55)}" ry="${n(size * 0.34)}" fill="${color}" transform="rotate(${n((a * 180) / Math.PI)} ${n(cx)} ${n(cy)})"/>`,
      )
    }
    p.add(`<circle cx="${n(head.x)}" cy="${n(head.y)}" r="${n(size * 0.36)}" fill="${color === m.accent ? m.layers[2] : m.accent}"/>`)
  }
}

const fields = (p, m) => {
  const { W, H, r } = p
  p.add(`<rect width="${W}" height="${H}" fill="${p.linear(m.sky)}"/>`)
  p.add(`<circle cx="${n(r.range(W * 0.15, W * 0.45))}" cy="${n(H * 0.24)}" r="${n(H * 0.08)}" fill="${m.sun}"/>`)
  const hill = (y, lift) =>
    `M0 ${n(y)} C${n(W * 0.3)} ${n(y - H * lift)} ${n(W * 0.6)} ${n(y + H * lift * 0.6)} ${W} ${n(y - H * lift * 0.4)}`
  const far = hill(H * 0.56, r.range(0.08, 0.14))
  const mid = hill(H * 0.7, r.range(0.06, 0.12))
  const near = hill(H * 0.84, r.range(0.05, 0.1))
  p.add(`<path d="${far} L${W} ${H} L0 ${H} Z" fill="${m.layers[0]}"/>`)
  // a lone tree on the far hill
  const tx = r.range(W * 0.55, W * 0.85)
  const ty = H * 0.52
  p.add(`<rect x="${n(tx - 6)}" y="${n(ty - 60)}" width="12" height="70" fill="${m.layers[2]}"/>`)
  p.add(`<circle cx="${n(tx)}" cy="${n(ty - 80)}" r="40" fill="${m.layers[2]}"/>`)
  p.add(`<circle cx="${n(tx - 28)}" cy="${n(ty - 60)}" r="28" fill="${m.layers[2]}"/>`)
  p.add(`<circle cx="${n(tx + 28)}" cy="${n(ty - 62)}" r="30" fill="${m.layers[2]}"/>`)
  p.add(`<path d="${mid} L${W} ${H} L0 ${H} Z" fill="${m.layers[1]}"/>`)
  p.add(`<path d="${near} L${W} ${H} L0 ${H} Z" fill="${m.layers[2]}"/>`)
  // furrows on the nearest field
  for (let i = 1; i < 6; i++) {
    const y = H * 0.84 + i * 26
    p.add(`<path d="${hill(y, 0.05)}" fill="none" stroke="${m.sky[0]}" stroke-width="5" opacity=".22"/>`)
  }
}

const space = (p, m) => {
  const { W, H, r } = p
  p.add(`<rect width="${W}" height="${H}" fill="${p.radial([m.layers[1], m.layers[2], '#05060F'], 0.3, 0.3)}"/>`)
  for (let i = 0; i < 3; i++) {
    const glow = p.radial([[r.pick([m.layers[0], m.accent]), 0.35], [m.layers[0], 0]])
    p.add(`<ellipse cx="${n(r.range(0, W))}" cy="${n(r.range(0, H))}" rx="${n(r.range(200, 360))}" ry="${n(r.range(120, 220))}" fill="${glow}"/>`)
  }
  for (let i = 0; i < 170; i++) {
    p.add(`<circle cx="${n(r.range(0, W))}" cy="${n(r.range(0, H))}" r="${n(r.range(0.6, 2.6))}" fill="#FFFFFF" opacity="${n(r.range(0.3, 1))}"/>`)
  }
  const cx = W * r.range(0.5, 0.66)
  const cy = H * r.range(0.52, 0.66)
  const radius = W * 0.2
  p.add(`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(radius)}" fill="${p.linear([m.accent, m.layers[0]], [0, 0, 1, 1])}"/>`)
  p.add(`<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(radius)}" fill="${p.radial([['#000000', 0], ['#000000', 0], ['#000000', 0.45]], 0.35, 0.3)}"/>`)
  p.add(
    `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(radius * 1.65)}" ry="${n(radius * 0.36)}" fill="none" stroke="${m.sun}" stroke-width="10" opacity=".8" transform="rotate(-16 ${n(cx)} ${n(cy)})"/>`,
  )
  p.add(`<circle cx="${n(W * 0.2)}" cy="${n(H * 0.24)}" r="26" fill="${m.sun}"/>`)
}

const coffee = (p, m) => {
  const { W, H, r } = p
  p.add(`<rect width="${W}" height="${H}" fill="${m.sky[1]}"/>`)
  for (let i = 0; i < 14; i++) {
    const y = i * (H / 14) + r.range(0, 30)
    p.add(`<path d="M0 ${n(y)} q${W / 4} ${n(r.range(-12, 12))} ${W / 2} 0 t${W / 2} 0" fill="none" stroke="${m.layers[1]}" stroke-width="3" opacity=".18"/>`)
  }
  // a notebook in the corner
  p.add(`<g transform="rotate(${n(r.range(-12, -4))} ${W * 0.25} ${H * 0.3})">`)
  p.add(`<rect x="${W * 0.06}" y="${H * 0.08}" width="${W * 0.36}" height="${H * 0.44}" rx="12" fill="${m.accent}"/>`)
  for (let i = 1; i < 8; i++) {
    p.add(`<rect x="${W * 0.1}" y="${n(H * 0.1 + i * 46)}" width="${W * 0.28}" height="4" rx="2" fill="#FFFFFF" opacity=".55"/>`)
  }
  p.add('</g>')
  const cx = W * 0.6
  const cy = H * 0.6
  p.add(`<circle cx="${cx + 14}" cy="${cy + 18}" r="${W * 0.27}" fill="#000000" opacity=".12"/>`)
  p.add(`<circle cx="${cx}" cy="${cy}" r="${W * 0.27}" fill="#FBF7F2"/>`)
  p.add(`<rect x="${cx + W * 0.13}" y="${cy - 22}" width="${W * 0.12}" height="44" rx="22" fill="#FFFFFF" stroke="#E6DED4" stroke-width="5"/>`)
  p.add(`<circle cx="${cx}" cy="${cy}" r="${W * 0.17}" fill="#FFFFFF" stroke="#E6DED4" stroke-width="6"/>`)
  p.add(`<circle cx="${cx}" cy="${cy}" r="${W * 0.135}" fill="#5A3420" stroke="#A8703F" stroke-width="10"/>`)
  // a heart of milk foam
  p.add(
    `<path d="M${cx} ${cy + 46} C${cx - 70} ${cy - 4} ${cx - 50} ${cy - 66} ${cx} ${cy - 30} C${cx + 50} ${cy - 66} ${cx + 70} ${cy - 4} ${cx} ${cy + 46} Z" fill="#EBCFAE"/>`,
  )
  p.add(`<g transform="rotate(${n(r.range(28, 48))} ${cx} ${cy})">`)
  p.add(`<rect x="${cx - 10}" y="${n(cy + W * 0.3)}" width="20" height="${W * 0.2}" rx="10" fill="#C9CED6"/>`)
  p.add(`<ellipse cx="${cx}" cy="${n(cy + W * 0.3)}" rx="26" ry="38" fill="#C9CED6"/>`)
  p.add('</g>')
  for (let i = 0; i < 5; i++) {
    const bx = r.range(W * 0.1, W * 0.35)
    const by = r.range(H * 0.62, H * 0.92)
    const a = n(r.range(0, 180))
    p.add(
      `<g transform="rotate(${a} ${n(bx)} ${n(by)})"><ellipse cx="${n(bx)}" cy="${n(by)}" rx="24" ry="16" fill="#4A2A18"/>` +
        `<path d="M${n(bx - 18)} ${n(by)} q18 -8 36 0" fill="none" stroke="#2B170C" stroke-width="3"/></g>`,
    )
  }
}

const abstract = (p, m) => {
  const { W, H, r } = p
  p.add(`<rect width="${W}" height="${H}" fill="${m.sky[0]}"/>`)
  p.add(`<circle cx="${n(W * r.range(0.25, 0.4))}" cy="${n(H * 0.3)}" r="${n(W * 0.28)}" fill="${m.layers[0]}"/>`)
  const x0 = W * r.range(0.4, 0.5)
  const rad = W * 0.22
  const y0 = H * 0.54
  p.add(`<path d="M${n(x0)} ${n(H * 0.96)} V${n(y0)} A${n(rad)} ${n(rad)} 0 0 1 ${n(x0 + rad * 2)} ${n(y0)} V${n(H * 0.96)} Z" fill="${m.layers[1]}"/>`)
  p.add(`<polygon points="0,${n(H * 0.7)} ${n(W * 0.5)},${H} 0,${H}" fill="${m.layers[2]}"/>`)
  p.add(`<circle cx="${n(W * 0.8)}" cy="${n(H * 0.18)}" r="${n(W * 0.08)}" fill="${m.accent}"/>`)
  p.add(`<path d="M${n(W * 0.62)} ${H} A${n(W * 0.2)} ${n(W * 0.2)} 0 0 1 ${n(W * 1.02)} ${H} Z" fill="${m.sun}"/>`)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      p.add(`<circle cx="${n(W * 0.08 + col * 30)}" cy="${n(H * 0.62 + row * 30)}" r="6" fill="${m.layers[2]}"/>`)
    }
  }
  for (let i = 0; i < 3; i++) {
    const y = H * 0.08 + i * 26
    p.add(`<path d="M${n(W * 0.5)} ${n(y)} q40 -22 80 0 t80 0" fill="none" stroke="${m.layers[2]}" stroke-width="6" stroke-linecap="round"/>`)
  }
}

const PAINTERS = { sea, mountains, forest, desert, city, flowers, fields, space, coffee, abstract }

// The SVG text of one picture: scene, color mood, the drawing's own size and the size to send.
export const drawPicture = ({ id, scene, mood, width, height }, outWidth) => {
  const picture = createPicture(width, height, id)
  PAINTERS[scene](picture, MOOD_COLORS[mood])
  return picture.toSvg(outWidth)
}
