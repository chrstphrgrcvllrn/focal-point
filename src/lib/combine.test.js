import { describe, expect, it } from 'vitest'
import { comboTabs, combineRows, pickedOptions, unseenPicks } from './combine.js'

const title = ['', 'Title']
const sheets = [
  { name: 'ad version', table: [title, ['Version Name', 'Template'], ['A', '1440x1440']] },
  {
    name: 'brand',
    table: [
      title,
      ['Version Name', 'Template', 'css_brand', 'logoImage'],
      ['black', '1440x1440', '', ''],
      ['white', '1440x1440', '#a{}', 'square.png'],
      ['white', '1000x1500', '', 'tall.png'],
    ],
  },
  { name: 'audience', table: [title, ['Version Name', 'Template', 'naming_audienceType'], ['ALL', '1440x1440', 'ALL']] },
  { name: 'notes', table: [['hello']] },
]
const tabs = comboTabs(sheets, 'ad version')
const row = (width, height, data = {}) => ({ width, height, data })

describe('combine', () => {
  it('lists the other tabs that have sizes, with their options', () => {
    expect(tabs.map((t) => [t.name, t.options.map((o) => o.name)])).toEqual([
      ['brand', ['black', 'white']],
      ['audience', ['ALL']],
    ])
  })

  it('reads an empty "show" or "hide" guide option from its name, and filled cells as written', () => {
    const guide = (rows) =>
      comboTabs([{ name: 'guide', table: [['Version Name', 'Template', 'gridGuide', 'safeZoneGuide'], ...rows] }])[0]
        .options.map((o) => o.sizes['1440x1440'])
    expect(guide([['show', '1440x1440', '', ''], ['hide', '1440x1440', '', '']])).toEqual([
      { gridGuide: 'Show', safeZoneGuide: 'Show' },
      { gridGuide: 'Hide', safeZoneGuide: 'Hide' },
    ])
    expect(guide([['show', '1440x1440', '', 'Show']])).toEqual([{ safeZoneGuide: 'Show' }])
  })

  it('picks only what has a single option, and drops a choice that is gone', () => {
    expect(pickedOptions(tabs)).toEqual({ brand: '', audience: 'ALL' })
    expect(pickedOptions(tabs, { brand: 'white' }).brand).toBe('white')
    expect(pickedOptions(tabs, { brand: 'red' }).brand).toBe('')
  })

  it("gives each row its own options' values for its size, without replacing the row's", () => {
    const rows = [
      { key: 'a', ...row(1440, 1440) },
      { key: 'b', ...row(1000, 1500, { logoImage: 'mine.png' }) },
      { key: 'c', ...row(1440, 1440) },
    ]
    const saved = { a: { brand: 'white' }, b: { brand: 'white' }, c: { brand: 'black' } }
    const [square, tall, black] = combineRows(rows, tabs, saved)
    expect(square.data).toEqual({ css_brand: '#a{}', logoImage: 'square.png', naming_audienceType: 'ALL' })
    expect(tall.data).toEqual({ logoImage: 'mine.png' })
    expect(black.data).toEqual({ naming_audienceType: 'ALL' })
  })

  it('keeps a merged row until its own choice changes', () => {
    const rows = [{ key: 'a', ...row(1440, 1440) }, { key: 'b', ...row(1440, 1440) }]
    const [a, b] = combineRows(rows, tabs, { a: { brand: 'white' } })
    const [a2, b2] = combineRows(rows, tabs, { a: { brand: 'white' }, b: { brand: 'white' } })
    expect(a2).toBe(a)
    expect(b2).not.toBe(b)
  })

  it('says which choices change nothing visible', () => {
    expect(unseenPicks(tabs, [{ brand: 'black', audience: 'ALL' }, { brand: 'white', audience: 'ALL' }])).toEqual([
      { tab: 'brand', option: 'black', why: 'empty' },
      { tab: 'audience', option: 'ALL', why: 'naming only' },
    ])
    expect(unseenPicks(tabs, [{ brand: 'white', audience: '' }])).toEqual([])
  })
})
