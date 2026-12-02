// A position is the template's CSS: the image sits at natural size, centred on the
// stage, then translate(x, y) rotate(r) scale(scale) around its own centre.
export function coverPosition(image, size) {
  return {
    x: -image.width / 2,
    y: -image.height / 2,
    r: 0,
    scale: Math.max(size.width / image.width, size.height / image.height),
  }
}

// Where that puts the image on the stage, as percentages of the stage.
export function imageBox(image, size, p) {
  const width = image.width * p.scale
  const height = image.height * p.scale
  const left = size.width / 2 + p.x + image.width / 2 - width / 2
  const top = size.height / 2 + p.y + image.height / 2 - height / 2
  return {
    left: `${(left / size.width) * 100}%`,
    top: `${(top / size.height) * 100}%`,
    width: `${(width / size.width) * 100}%`,
    height: `${(height / size.height) * 100}%`,
  }
}

export function marginBox(size, m) {
  return {
    left: `${(m.left / size.width) * 100}%`,
    top: `${(m.top / size.height) * 100}%`,
    right: `${(m.right / size.width) * 100}%`,
    bottom: `${(m.bottom / size.height) * 100}%`,
  }
}

export const clampScale = (n) => Math.min(20, Math.max(0.02, n))

export const toCss = (p) =>
  `#imgBackground { transform: translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${p.r}deg) scale(${p.scale.toFixed(4)}); }`

const TRANSFORM =
  /translate\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px\)\s*rotate\(\s*(-?[\d.]+)deg\)\s*scale\(\s*([\d.]+)\)/

export function parsePosition(css) {
  const found = css.match(TRANSFORM)
  if (!found) return null
  const [x, y, r, scale] = found.slice(1).map(Number)
  return { x, y, r, scale }
}

// Reads preview_safezone.html, or a CSS file with "/* row 10 - 1440x1440 - name */" comments.
export function parseReference(text) {
  const refs = []
  const add = (title, row, width, height, css) => {
    const position = parsePosition(css)
    if (position) refs.push({ title, row: Number(row), size: `${width}x${height}`, position })
  }

  let title = ''
  const html =
    /<h2>([^<]+)<\/h2>|<div class=set>([^<]+)<\/div>|<b>Row (\d+) · (\d+)x(\d+)<\/b><pre>([^<]*)<\/pre>/g
  for (const [, heading, set, row, width, height, css] of text.matchAll(html)) {
    if (row) add(title, row, width, height, css)
    else title = heading ?? set
  }

  const commented = /\/\*\s*row (\d+) - (\d+)x(\d+) - (.+?)\s*\*\/\s*#imgBackground\s*\{([^}]*)\}/gi
  for (const [, row, width, height, name, css] of text.matchAll(commented)) add(name, row, width, height, css)

  return refs
}

const words = (name) =>
  name
    .toLowerCase()
    .replace(/\.(jpe?g|png|webp|avif)$/, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)

// "VERTEX SP_3" belongs to "l663_vertex_4_see_sp_3_jn_combined.jpg": every word is in the file name.
export function findRef(refs, fileName, sizeId) {
  const file = new Set(words(fileName))
  return refs.find((ref) => ref.size === sizeId && words(ref.title).every((word) => file.has(word)))
}

const BACKGROUND_RULE = /#imgBackground\s*\{[^}]*\}/

// Swaps only the background rule, keeping any other rules in a focalPoint cell.
export const withBackground = (focalPoint, p) =>
  BACKGROUND_RULE.test(focalPoint)
    ? focalPoint.replace(BACKGROUND_RULE, toCss(p))
    : [focalPoint, toCss(p)].filter(Boolean).join(' ')

// The template gives the background min-width/min-height 100%, so an image smaller than
// a size is first enlarged to cover it. `fit` is that enlargement.
export function layoutBox(image, size) {
  const width = Math.max(image.width, size.width)
  const height = Math.max(image.height, size.height)
  return { width, height, fit: Math.max(width / image.width, height / image.height) }
}
