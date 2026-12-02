import { describe, expect, it } from 'vitest'
import { readFeed } from './csv.js'
import { arrangeRows, insertRow, originalList, removeRow, setAddedCell } from './rows.js'

const parsed = readFeed([
  ['Version Name', 'Template'],
  ['a', '1440x1440'],
  ['a', '1440x1440'],
  ['b', '1200x628'],
])
const keys = (feed) => feed.rows.map((row) => row.key)

describe('feed rows', () => {
  it('leaves the feed as it is without a list', () => {
    expect(arrangeRows(parsed, null)).toBe(parsed)
  })

  it('keeps each row its key when another is deleted', () => {
    const feed = arrangeRows(parsed, removeRow(originalList(parsed), 0))
    expect(keys(feed)).toEqual(['a|1440x1440|2', 'b|1200x628|1'])
    expect(feed.rows[0].n).toBe(2)
  })

  it('gives a new row its own key and leaves the others alone', () => {
    const copy = { id: 'x', from: 1, cells: ['a', '1440x1440'] }
    const feed = arrangeRows(parsed, insertRow(originalList(parsed), 1, copy))
    expect(keys(feed)).toEqual(['a|1440x1440|1', 'added:x', 'a|1440x1440|2', 'b|1200x628|1'])
    expect(feed.added.get(2)).toBe('added:x')
  })

  it('makes a blank row a banner once it has a size', () => {
    const list = insertRow(originalList(parsed), 3, { id: 'y', from: 3, cells: ['', ''] })
    expect(arrangeRows(parsed, list).rows).toHaveLength(3)
    expect(keys(arrangeRows(parsed, setAddedCell(list, 'added:y', 1, '1000x1500')))).toContain('added:y')
  })
})
