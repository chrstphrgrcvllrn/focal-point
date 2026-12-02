// Gradient layers on the template's background, under the copy. Same model and CSS as
// chrstphrvllrn.github.io/linear-gradient-helper:
//   { overlay, useVar, before: layer | null, after: layer | null }
//   layer = { angle, fade, stops: [{ hex, pos, k }] }   k = opacity (times --image-overlay if useVar)

const SELECTOR = '#backgroundContainer'
export const LAYERS = ['before', 'after'] // ::after paints on top
export const DIRECTIONS = [['To bottom', 180], ['To top', 0], ['To right', 90], ['To left', 270]]
const WORDS = { 0: 'to top', 90: 'to right', 180: 'to bottom', 270: 'to left' }

export const round = (n) => String(parseFloat(Number(n).toFixed(3)))
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const direction = (angle) => WORDS[angle] ?? `${round(angle)}deg`
const ordered = (stops) => [...stops].sort((a, b) => a.pos - b.pos)
const fadeMask = (fade) =>
  `linear-gradient(to right, transparent, #000 ${round(fade)}%, #000 ${round(100 - fade)}%, transparent)`

export const newLayer = (angle = 180, hex = '#000000') => ({
  angle,
  fade: 0,
  stops: [{ hex, pos: 0, k: 0.6 }, { hex, pos: 40, k: 0 }],
})
export const EMPTY = { overlay: 0.96, useVar: true, before: null, after: null }
export const hasGradient = (setting) => Boolean(setting?.before || setting?.after)

export const alphaOf = (stop, setting) => stop.k * (setting.useVar ? setting.overlay : 1)

// The gradient with every number worked out, for drawing outside the template.
export function cssBackground(layer, setting, angle = layer.angle) {
  const stops = ordered(layer.stops).map(
    (stop) => `rgba(${rgbOf(stop.hex).join(', ')}, ${round(alphaOf(stop, setting))}) ${round(stop.pos)}%`,
  )
  return `linear-gradient(${direction(angle)}, ${stops.join(', ')})`
}
export const layerStyle = (layer, setting) => ({
  background: cssBackground(layer, setting),
  maskImage: layer.fade ? fadeMask(layer.fade) : undefined,
})

function block(name, layer, setting) {
  const alpha = (stop) =>
    stop.k === 0 ? '0' : setting.useVar ? `calc(var(--image-overlay) * ${round(stop.k)})` : round(stop.k)
  const stops = ordered(layer.stops)
    .map((stop) => `    rgb(${rgbOf(stop.hex).join(' ')} / ${alpha(stop)}) ${round(stop.pos)}%`)
    .join(',\n')
  const mask = layer.fade
    ? `  -webkit-mask-image: ${fadeMask(layer.fade)};\n  mask-image: ${fadeMask(layer.fade)};\n`
    : ''
  return (
    `${SELECTOR}::${name} {\n  content: "";\n  position: absolute;\n  inset: 0;\n` +
    `  z-index: ${name === 'before' ? 1 : 2};\n  background: linear-gradient(\n    ${direction(layer.angle)},\n` +
    `${stops}\n  );\n${mask}  pointer-events: none;\n}`
  )
}

export function gradientCss(setting) {
  const layers = LAYERS.filter((name) => setting?.[name]).map((name) => block(name, setting[name], setting))
  if (!layers.length) return ''
  const variable = setting.useVar ? [`${SELECTOR} {\n  --image-overlay: ${round(setting.overlay)};\n}`] : []
  return [...variable, ...layers].join('\n\n')
}

// For the live preview: also switches off a layer that the sheet's css_version already has.
export const previewCss = (setting) =>
  [
    gradientCss(setting),
    ...LAYERS.filter((name) => !setting[name]).map((name) => `${SELECTOR}::${name} { content: none; }`),
  ]
    .filter(Boolean)
    .join('\n')

export function redden(setting) {
  const red = (layer) => layer && { ...layer, stops: layer.stops.map((stop) => ({ ...stop, hex: '#ff0000' })) }
  return { ...setting, before: red(setting.before), after: red(setting.after) }
}

// Splits on the commas that are not inside brackets.
function parts(text) {
  const out = []
  let depth = 0
  let current = ''
  for (const c of text) {
    if (c === '(') depth++
    if (c === ')') depth--
    if (c === ',' && depth === 0) {
      out.push(current)
      current = ''
    } else current += c
  }
  return [...out, current].map((part) => part.trim()).filter(Boolean)
}

// What is between the brackets that open at `from`.
function inside(text, from) {
  let depth = 0
  for (let i = from; i < text.length; i++) {
    if (text[i] === '(') depth++
    if (text[i] === ')' && --depth === 0) return text.slice(from + 1, i)
  }
  return null
}

const toHex = (rgb) => `#${rgb.map((n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')).join('')}`

function parseStop(text) {
  const position = /\s(-?[\d.]+)%$/.exec(text)
  const color = (position ? text.slice(0, position.index) : text).trim()
  const stop = { pos: position ? Number(position[1]) : null, useVar: false }
  if (color === 'transparent') return { ...stop, hex: '#000000', k: 0 }
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color)
  if (hex) {
    const full = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1]
    return { ...stop, hex: `#${full.toLowerCase()}`, k: 1 }
  }
  const body = /^rgba?\(([\s\S]*)\)$/i.exec(color)?.[1]
  if (!body) return null
  const [channels, slash] = body.split(/\/(?![^(]*\))/)
  const values = channels.split(/[\s,]+/).filter(Boolean)
  const alpha = (slash ?? values[3] ?? '1').trim()
  const scaled = /var\(\s*--image-overlay\s*\)\s*\*\s*([\d.]+)/.exec(alpha)
  const k = scaled ? Number(scaled[1]) : alpha.endsWith('%') ? parseFloat(alpha) / 100 : Number(alpha)
  const rgb = values.slice(0, 3).map(Number)
  if (rgb.length < 3 || [...rgb, k].some(Number.isNaN)) return null
  return { ...stop, hex: toHex(rgb), k, useVar: Boolean(scaled) }
}

function parseLayer(body) {
  const at = body.search(/background(-image)?\s*:\s*linear-gradient\(/)
  if (at < 0) return null
  const list = inside(body, body.indexOf('(', at))
  if (list === null) return null
  const items = parts(list)
  let angle = 180
  const turn = /^(-?[\d.]+)deg$/.exec(items[0])
  const word = Object.entries(WORDS).find(([, text]) => text === items[0])
  if (turn || word) {
    angle = turn ? Number(turn[1]) : Number(word[0])
    items.shift()
  }
  const stops = items.map(parseStop)
  if (stops.length < 2 || stops.includes(null)) return null
  const fade = /mask-image\s*:[^;]*?#000\s+([\d.]+)%/.exec(body)
  return {
    useVar: stops.some((stop) => stop.useVar),
    layer: {
      angle,
      fade: fade ? Number(fade[1]) : 0,
      // Stops without a position are spread evenly.
      stops: stops.map(({ hex, pos, k }, i) => ({ hex, k, pos: pos ?? (i / (stops.length - 1)) * 100 })),
    },
  }
}

// Reads pasted CSS, or a sheet cell that already holds a gradient. null if there is none.
export function parseCss(text) {
  const setting = { ...EMPTY, useVar: false }
  for (const [, name, body] of String(text).matchAll(/::?(before|after)\s*\{([^}]*)\}/g)) {
    const found = parseLayer(body)
    if (!found) continue
    setting[name] = found.layer
    setting.useVar ||= found.useVar
  }
  const overlay = /--image-overlay\s*:\s*([\d.]+)/.exec(text)
  if (overlay) setting.overlay = Number(overlay[1])
  return hasGradient(setting) ? setting : null
}

// Settings saved by the earlier top / bottom controls.
export function upgrade(setting) {
  if (!setting?.top) return setting
  const side = ({ on, color, opacity, size }, angle) =>
    on ? { angle, fade: 0, stops: [{ hex: color, pos: 0, k: opacity }, { hex: color, pos: size, k: 0 }] } : null
  return { ...EMPTY, useVar: false, before: side(setting.top, 180), after: side(setting.bottom, 0) }
}

const BLOCK = /\s*\/\* gradient:start \*\/[\s\S]*?\/\* gradient:end \*\//

// Puts the gradient into a css_version cell on one line, replacing only a block added here before.
export function mergeCss(existing, setting) {
  const rest = existing.replace(BLOCK, '').trim()
  const css = gradientCss(setting).replace(/\s+/g, ' ')
  return [rest, css && `/* gradient:start */ ${css} /* gradient:end */`].filter(Boolean).join(' ')
}
