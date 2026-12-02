import { describe, expect, it } from 'vitest'
import { extensionFor } from './extension.js'
import { markStyle, positionFor } from './focal.js'

const image = { width: 4000, height: 3000 }
const size = { width: 1000, height: 1000, safe: { top: 500, right: 100, bottom: 100, left: 100 } }
const current = { x: 0, y: 0, r: 0, scale: 0.5 }

// Where a source-image rectangle ends up on the stage.
function onStage(mark, p) {
  const left = size.width / 2 + p.x + image.width / 2 - (image.width * p.scale) / 2
  const top = size.height / 2 + p.y + image.height / 2 - (image.height * p.scale) / 2
  return {
    x: left + mark.x * image.width * p.scale,
    y: top + mark.y * image.height * p.scale,
    w: mark.w * image.width * p.scale,
    h: mark.h * image.height * p.scale,
  }
}

describe('positionFor', () => {
  it('fits a box inside the target area', () => {
    const mark = { x: 0.3, y: 0.5, w: 0.4, h: 0.2 }
    const r = onStage(mark, positionFor(image, image, size, mark, current))
    expect(r.x).toBeCloseTo(100)
    expect(r.w).toBeCloseTo(800)
    expect(r.y).toBeGreaterThanOrEqual(499.5)
    expect(r.y + r.h).toBeLessThanOrEqual(900.5)
  })

  it('moves off centre to avoid a gap while the box stays inside', () => {
    // Box near the bottom of the image: centring it would show empty canvas below.
    const mark = { x: 0.4, y: 0.93, w: 0.1, h: 0.05 }
    const p = positionFor(image, image, size, mark, current)
    expect(extensionFor(image, size, p)).toEqual({ top: 0, right: 0, bottom: 0, left: 0 })
    const r = onStage(mark, p)
    expect(r.y + r.h).toBeLessThanOrEqual(900.5)
    expect(r.y + r.h / 2).toBeGreaterThan(700)
  })

  it('leaves a gap, and reports it, when the car cannot otherwise fit', () => {
    const mark = { x: 0.01, y: 0.1, w: 0.98, h: 0.3 }
    const p = positionFor(image, image, size, mark, current)
    expect(onStage(mark, p).x).toBeCloseTo(100)
    expect(extensionFor(image, size, p).top).toBeGreaterThan(0)
    expect(extensionFor(image, size, p).left).toBeGreaterThan(0)
  })

  it('puts a point at the target centre without changing scale', () => {
    const mark = { x: 0.5, y: 0.5, w: 0, h: 0 }
    const p = positionFor(image, image, size, mark, current)
    const r = onStage(mark, p)
    expect(p.scale).toBe(0.5)
    expect([r.x, r.y]).toEqual([500, 700])
  })
})

describe('markStyle', () => {
  it('draws the mark where it was placed', () => {
    const mark = { x: 0.25, y: 0.5, w: 0.5, h: 0.2 }
    const p = positionFor(image, image, size, mark, current)
    const style = markStyle(image, image, size, mark, p)
    expect(parseFloat(style.left)).toBeCloseTo(onStage(mark, p).x / 10)
    expect(parseFloat(style.width)).toBeCloseTo(onStage(mark, p).w / 10)
  })
})
