import { describe, expect, it } from 'vitest'
import { SIZES, sizeGroups } from './presets.js'

describe('size list', () => {
  it('is grouped by platform, with sizes the app does not know under Other', () => {
    expect(sizeGroups(SIZES).map((g) => g.platform)).toEqual(['Meta', 'LinkedIn', 'Pinterest', 'TikTok', 'YouTube'])
    expect(sizeGroups(SIZES).at(-1).items.map((i) => i.text)).toEqual(['16:9 · 1920x1080', 'Shorts 9:16 · 1080x1920'])
    expect(sizeGroups([{ id: '300x250', label: '300x250' }])).toEqual([
      { platform: 'Other', items: [{ id: '300x250', text: '300x250' }] },
    ])
  })
  it("lists Meta's carousel sizes apart from its single-image ones", () => {
    expect(sizeGroups(SIZES)[0].items.map((i) => i.text)).toContain('Carousel 1:1 · 1080x1080')
  })
})
