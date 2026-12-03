import { describe, expect, it } from 'vitest'
import { luminance, ratio, readContrast, WEAK_SHARE } from './contrast.js'

const pixels = (...colours) => colours.flatMap((c) => [...c, 255])
const white = [255, 255, 255]
const black = [0, 0, 0]

describe('contrast', () => {
  it('runs from 1 for the same colour to 21 for black on white', () => {
    expect(ratio(luminance(...white), luminance(...white))).toBeCloseTo(1)
    expect(ratio(luminance(...white), luminance(...black))).toBeCloseTo(21)
  })

  it('says how much of the background is too close to the text', () => {
    const { share, typical } = readContrast(pixels(black, black, black, [250, 250, 250]), white, 3)
    expect(share).toBe(0.25)
    expect(share >= WEAK_SHARE).toBe(true)
    expect(typical).toBeCloseTo(21)
    // A mid grey under white text passes as large text but not as small.
    const grey = pixels([128, 128, 128])
    expect([readContrast(grey, white, 3).share, readContrast(grey, white, 4.5).share]).toEqual([0, 1])
    expect(readContrast(pixels(black, black), white, 3).share).toBe(0)
  })
})
