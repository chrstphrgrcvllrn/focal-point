import { describe, expect, it } from 'vitest'
import { GRADIENT_PRESETS } from '../data/gradientPresets.js'
import { applyEdits, parseFeed } from './feed.js'
import { EMPTY, gradientCss, mergeCss, newLayer, parseCss, previewCss, upgrade } from './gradient.js'

const one = { ...EMPTY, before: newLayer(180, '#102030') }

describe('gradient css', () => {
  it('writes only the layers there are, scaled by --image-overlay', () => {
    const css = gradientCss(one)
    expect(css).toContain('--image-overlay: 0.96;')
    expect(css).toContain('rgb(16 32 48 / calc(var(--image-overlay) * 0.6)) 0%')
    expect(css).not.toContain('::after')
    expect(previewCss(one)).toContain('::after { content: none; }')
  })

  it('reads back what it writes, and every preset', () => {
    expect(parseCss(gradientCss(one))).toEqual(one)
    for (const preset of GRADIENT_PRESETS) {
      const setting = parseCss(preset.css)
      expect(setting.after.stops.length, preset.name).toBeGreaterThan(1)
      expect(parseCss(gradientCss(setting))).toEqual(setting)
    }
    expect(parseCss('a { color: red }')).toBeNull()
  })

  it('upgrades the earlier top / bottom settings', () => {
    const off = { on: false, color: '#000000', opacity: 0.6, size: 35 }
    const setting = upgrade({ top: off, bottom: { ...off, on: true } })
    expect(setting.before).toBeNull()
    expect(setting.after.angle).toBe(0)
  })

  it('replaces its own block and keeps other css', () => {
    const once = mergeCss('.a { color: red; }', one)
    expect(mergeCss(once, one)).toBe(once)
    expect(once).not.toContain('\n')
    expect(mergeCss(once, EMPTY)).toBe('.a { color: red; }')
  })

  it('edits the css_version column of the rows it applies to', () => {
    const feed = parseFeed({ name: 'f.csv', text: 'Template,css_version,focalPoint\n1440x1440,,\n1200x628,,' })
    const { table, edits } = applyEdits(feed, {}, { [feed.rows[1].key]: one })
    expect(table[1][1]).toBe('')
    expect(table[2][1]).toContain('gradient:start')
    expect(edits.map((e) => [e.row, e.column])).toEqual([[2, 1]])
  })
})
