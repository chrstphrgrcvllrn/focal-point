import { describe, expect, it } from 'vitest'
import { combine, extendedSize, extensionFor } from './extension.js'

const image = { width: 2000, height: 1000 }
const square = { width: 1000, height: 1000 }
// Centred, and just covering the square.
const covering = { x: -1000, y: -500, r: 0, scale: 1 }

describe('extension', () => {
  it('needs nothing when the image covers the size', () => {
    expect(extensionFor(image, square, covering)).toEqual(
      { top: 0, right: 0, bottom: 0, left: 0 })
  })

  it('reports the shortfall in source image pixels', () => {
    // Half scale: the image is 1000x500 on a 1000x1000 stage.
    const p = { ...covering, scale: 0.5 }
    expect(extensionFor(image, square, p)).toEqual({ top: 500, right: 0, bottom: 500, left: 0 })
  })

  it('combines sizes into one figure for the single image', () => {
    const all = combine([
      { top: 10, right: 0, bottom: 5, left: 0 },
      { top: 2, right: 30, bottom: 8, left: 0 },
    ])
    expect(all).toEqual({ top: 10, right: 30, bottom: 8, left: 0 })
    expect(extendedSize(image, all)).toEqual({ width: 2030, height: 1018 })
  })
})
