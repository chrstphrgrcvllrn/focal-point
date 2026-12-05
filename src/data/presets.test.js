import { describe, expect, it } from 'vitest'
import { customSize, DISPLAY_SIZES, SIZES, sizeGroups, sizeKind } from './presets.js'

describe('size list', () => {
  it('is grouped by platform, with sizes the app does not know under Other', () => {
    expect(sizeGroups(SIZES).map((g) => g.platform)).toEqual(['Meta', 'LinkedIn', 'Pinterest', 'TikTok', 'YouTube'])
    expect(sizeGroups(SIZES).at(-1).items.map((i) => i.text)).toEqual(['16:9 · 1920x1080', 'Shorts 9:16 · 1080x1920'])
    expect(sizeGroups([{ id: '111x222', label: '111x222' }])).toEqual([
      { platform: 'Other', items: [{ id: '111x222', text: '111x222' }] },
    ])
  })
  it("lists Meta's carousel sizes apart from its single-image ones", () => {
    expect(sizeGroups(SIZES)[0].items.map((i) => i.text)).toContain('Carousel 1:1 · 1080x1080')
  })
})

describe('display and custom sizes', () => {
  it('puts each size under its own tab and group', () => {
    const custom = customSize('640', '360')
    expect([SIZES[0], DISPLAY_SIZES[0], custom].map(sizeKind)).toEqual(['social', 'display', 'custom'])
    expect(sizeGroups([custom, DISPLAY_SIZES[0]]).map((g) => g.platform)).toEqual(['Display', 'Custom'])
    expect(new Set([...SIZES, ...DISPLAY_SIZES].map((s) => s.id)).size).toBe(SIZES.length + DISPLAY_SIZES.length)
  })
  it('refuses a custom size that is not two whole numbers above zero', () => {
    expect([['', 100], [0, 100], [100.5, 100], [100, -5]].map(([w, h]) => customSize(w, h))).toEqual([null, null, null, null])
  })
})
