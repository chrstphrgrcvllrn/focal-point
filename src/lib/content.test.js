import { describe, expect, it } from 'vitest'
import { editRows, feedFields, setCell } from './content.js'
import { applyEdits, parseFeed } from './feed.js'
import { EMPTY, newLayer } from './gradient.js'

const feed = parseFeed({
  name: 'f.csv',
  text: 'Version Name,Template,headline,css_version,focalPoint\nA,1440x1440,Old,,\nB,1200x628,Keep,,',
})
const [first, second] = feed.rows

describe('banner content', () => {
  it('changes only the edited row, under the column and template names', () => {
    const [a, b] = editRows(feed, { [first.key]: { 2: 'New' } })
    expect([a.data.headline, a.data.copyHeading]).toEqual(['New', 'New'])
    expect(b.data.copyHeading).toBe(second.data.copyHeading)
  })

  it('stores a typed cell, drops it when put back, and follows a new size', () => {
    const typed = setCell({}, feed, first.key, 1, '1080x1920')
    expect(editRows(feed, typed)[0]).toMatchObject({ key: first.key, width: 1080, height: 1920 })
    expect(setCell(typed, feed, first.key, 1, '1440x1440')).toEqual({})
  })

  it('offers content columns but not the ones that identify the row', () => {
    const labels = feedFields(feed, first, undefined, {}).map((f) => f.label)
    expect(labels).toEqual(['headline', 'css_version'])
  })

  it('writes edits to the sheet, one value per cell, keeping the gradient', () => {
    const shade = { ...EMPTY, before: newLayer() }
    const { table, edits } = applyEdits(feed, {}, { [first.key]: shade }, { [first.key]: { 2: 'New', 3: '.a{}' } })
    expect(table[1][2]).toBe('New')
    expect(table[1][3]).toMatch(/^\.a\{\} \/\* gradient:start/)
    expect(edits).toHaveLength(2)
    expect(table[2][2]).toBe('Keep')
  })
})
