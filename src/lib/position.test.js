import { describe, expect, it } from 'vitest'
import { findRef, imageBox, layoutBox, parseReference, templatePosition, toCss, withBackground } from './position.js'

const css = '#imgBackground { transform: translate(-1391.5px, -1253.3px) rotate(0deg) scale(1.0000); }'

describe('position', () => {
  it('places a template transform on the stage', () => {
    const box = imageBox({ width: 2780, height: 2806 }, { width: 1440, height: 1440 },
      { x: -1391.5, y: -1253.3, r: 0, scale: 1 })
    expect(parseFloat(box.left)).toBeCloseTo((-671.5 / 1440) * 100)
    expect(parseFloat(box.top)).toBeCloseTo((-533.3 / 1440) * 100)
  })

  it('starts centred at its own size, as the template does', () => {
    const image = { width: 2000, height: 3000 }
    const size = { width: 1000, height: 1000 }
    expect(imageBox(image, size, templatePosition(image))).toEqual(
      { left: '-50%', top: '-100%', width: '200%', height: '300%' })
  })
})

describe('reference files', () => {
  it('reads both page layouts and writes the same CSS back', () => {
    for (const heading of ['<h2>NAMIB 110</h2>', '<div class=set>NAMIB 110</div>']) {
      const [ref] = parseReference(`${heading}<b>Row 10 · 1440x1440</b><pre>${css}</pre>`)
      expect(ref).toMatchObject({ title: 'NAMIB 110', row: 10, size: '1440x1440' })
      expect(toCss(ref.position)).toBe(css)
    }
  })

  it('reads a commented CSS file', () => {
    const [ref] = parseReference(`/* row 10 - 1440x1440 - Car_NAMIB.jpg */\n${css}`)
    expect(ref).toMatchObject({ title: 'Car_NAMIB.jpg', row: 10 })
  })

  it('matches a creative to its file name', () => {
    const refs = [{ title: 'VERTEX 110', size: 's' }, { title: 'VERTEX SP_3', size: 's' }]
    expect(findRef(refs, 'l663_vertex_4_see_sp_3_jn_combined.jpg', 's')).toBe(refs[1])
    expect(findRef(refs, 'namib_110_combined.jpg', 's')).toBeUndefined()
  })
})

describe('feed cells', () => {
  const p = { x: 1, y: 2, r: 0, scale: 1 }
  it('replaces only the background rule', () => {
    const cell = '#legalContainer { transform: translate(0px, 4px); } #imgBackground { transform: scale(2); }'
    expect(withBackground(cell, p)).toBe(`#legalContainer { transform: translate(0px, 4px); } ${toCss(p)}`)
    expect(withBackground('', p)).toBe(toCss(p))
  })

  it('matches the template when an image is smaller than the size', () => {
    expect(layoutBox({ width: 1000, height: 1000 }, { width: 1440, height: 800 }))
      .toEqual({ width: 1440, height: 1440, fit: 1.44 })
    expect(layoutBox({ width: 1000, height: 500 }, { width: 1440, height: 1440 }))
      .toEqual({ width: 2880, height: 1440, fit: 2.88 })
  })
})
