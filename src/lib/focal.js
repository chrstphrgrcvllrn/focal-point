// A mark is { x, y, w, h } as fractions of the source image; w = h = 0 is a point.
import { clampScale } from './position.js'

// The area the mark should land in: the car box, else the platform safe zone, else a 5% margin.
export function targetRect(size) {
  const edge = Math.min(size.width, size.height) * 0.05
  const m = size.safe ?? size.zone ?? { top: edge, right: edge, bottom: edge, left: edge }
  return { x: m.left, y: m.top, w: size.width - m.left - m.right, h: size.height - m.top - m.bottom }
}

const clamp = (n, low, high) => Math.min(high, Math.max(low, n))

// Where the image's left (or top) edge goes along one axis.
function place({ stage, image, start, length, targetStart, targetLength }) {
  const centred = targetStart + targetLength / 2 - (start + length / 2)
  let low = -Infinity
  let high = Infinity
  // Keep the mark inside the target when it fits there.
  if (length <= targetLength + 0.5) {
    low = targetStart - start
    high = Math.max(low, targetStart + targetLength - (start + length))
  }
  // Then avoid gaps, if that can be done without pushing the mark out.
  if (image >= stage) {
    const from = Math.max(low, stage - image)
    const to = Math.min(high, 0)
    if (from <= to) return clamp(centred, from, to)
  }
  return clamp(centred, low, high)
}

// The mark in layout-box pixels.
function markInBox(image, box, mark) {
  const content = Math.max(box.width / image.width, box.height / image.height)
  const toBox = (fraction, natural, length) => (length - natural * content) / 2 + fraction * natural * content
  return {
    x: toBox(mark.x, image.width, box.width),
    y: toBox(mark.y, image.height, box.height),
    w: mark.w * image.width * content,
    h: mark.h * image.height * content,
  }
}

// Where the mark appears on a size at a given position, as percentages of the size.
export function markStyle(image, box, size, mark, position) {
  const r = markInBox(image, box, mark)
  const s = position.scale
  const left = size.width / 2 + position.x + box.width / 2 - (box.width * s) / 2
  const top = size.height / 2 + position.y + box.height / 2 - (box.height * s) / 2
  return {
    left: `${((left + r.x * s) / size.width) * 100}%`,
    top: `${((top + r.y * s) / size.height) * 100}%`,
    width: `${((r.w * s) / size.width) * 100}%`,
    height: `${((r.h * s) / size.height) * 100}%`,
  }
}

// `box` is the template's layout box (see layoutBox); the picture covers it like object-fit.
export function positionFor(image, box, size, mark, current) {
  const { x: bx, y: by, w: bw, h: bh } = markInBox(image, box, mark)

  const target = targetRect(size)
  const cover = Math.max(size.width / box.width, size.height / box.height)
  // A box sets the scale. A point keeps the current one, but never less than covering.
  const scale = clampScale(
    bw > 0 && bh > 0 ? Math.min(target.w / bw, target.h / bh) : Math.max(current.scale, cover),
  )

  const width = box.width * scale
  const height = box.height * scale
  const left = place({ stage: size.width, image: width, start: bx * scale, length: bw * scale,
    targetStart: target.x, targetLength: target.w })
  const top = place({ stage: size.height, image: height, start: by * scale, length: bh * scale,
    targetStart: target.y, targetLength: target.h })

  return {
    x: left - size.width / 2 - box.width / 2 + width / 2,
    y: top - size.height / 2 - box.height / 2 + height / 2,
    r: current.r,
    scale,
  }
}
