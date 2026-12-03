// Lays out each creative off screen to find where a piece of text sits, then reads the photo behind
// it. Gradients or shapes drawn by CSS over the photo are not counted.
import { readContrast } from './contrast.js'
import { toCss } from './position.js'
import { buildAd } from './template.js'

const SCALE = 0.25 // of the creative's own pixels: plenty for colour

function load(frame, html) {
  return new Promise((resolve) => {
    frame.onload = async () => {
      await frame.contentDocument.fonts.ready
      resolve(frame.contentDocument)
    }
    frame.srcdoc = html
  })
}

// The element's lines of text as { rect, colour }.
function textLines(page, id) {
  const element = page.getElementById(id)
  if (!element) return []
  const walker = page.createTreeWalker(element, 4) // text nodes
  const lines = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent.trim()) continue
    const colour = page.defaultView.getComputedStyle(node.parentElement).color.match(/[\d.]+/g).slice(0, 3).map(Number)
    const range = page.createRange()
    range.selectNodeContents(node)
    for (const rect of range.getClientRects()) if (rect.width > 1 && rect.height > 1) lines.push({ rect, colour })
  }
  return lines
}

// The photo as the preview places it: covering the template's image element.
function photoBehind(page, bitmap, size) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(size.width * SCALE)
  canvas.height = Math.round(size.height * SCALE)
  const context = canvas.getContext('2d', { willReadFrequently: true })
  const box = page.getElementById('imgBackground').getBoundingClientRect()
  const cover = Math.max(box.width / bitmap.width, box.height / bitmap.height)
  const width = bitmap.width * cover
  const height = bitmap.height * cover
  context.drawImage(bitmap, (box.x + (box.width - width) / 2) * SCALE, (box.y + (box.height - height) / 2) * SCALE,
    width * SCALE, height * SCALE)
  return { canvas, context }
}

// The worst line's figures, or null where the text isn't shown.
function measure(page, bitmap, size, { element, min }) {
  const lines = textLines(page, element)
  const { canvas, context } = photoBehind(page, bitmap, size)
  let worst
  for (const { rect, colour } of lines) {
    const x = Math.max(0, Math.floor(rect.left * SCALE))
    const y = Math.max(0, Math.floor(rect.top * SCALE))
    const w = Math.min(canvas.width, Math.ceil(rect.right * SCALE)) - x
    const h = Math.min(canvas.height, Math.ceil(rect.bottom * SCALE)) - y
    if (w <= 0 || h <= 0) continue
    const found = readContrast(context.getImageData(x, y, w, h).data, colour, min)
    if (!worst || found.share > worst.share) worst = found
  }
  return worst ?? null
}

// `cards` are feed cards with an image. Calls `onResult(card, result)` one at a time until
// `stopped()` says otherwise.
export async function checkContrast(cards, { check, template, uploads, onResult, stopped }) {
  const frame = document.createElement('iframe')
  frame.sandbox = 'allow-same-origin'
  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText = 'position:fixed;left:-100000px;top:0;border:0;visibility:hidden'
  document.body.append(frame)
  const bitmaps = new Map()
  try {
    for (const card of cards) {
      if (stopped()) return
      const { size, image } = card
      if (!bitmaps.has(image.id)) bitmaps.set(image.id, await createImageBitmap(image.blob))
      frame.style.width = `${size.width}px`
      frame.style.height = `${size.height}px`
      const data = { ...card.data, ad_platform: card.data.ad_platform || size.platform || 'Default' }
      const page = await load(frame, buildAd(template, data, image.url, {}, uploads))
      const picture = page.getElementById('imgBackground')
      if (picture) picture.style.transform = toCss(card.after).match(/transform: ([^;]+)/)[1]
      onResult(card, picture ? measure(page, bitmaps.get(image.id), size, check) : null)
    }
  } finally {
    frame.remove()
    for (const bitmap of bitmaps.values()) bitmap.close()
  }
}
