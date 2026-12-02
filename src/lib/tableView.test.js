import { describe, expect, it } from 'vitest'
import { headerRow, viewRows } from './tableView.js'

const body = ['1200x628', '', '1000x1500', '1440x1440'].map((cell, index) => ({ cells: [cell], index }))
const order = (rows) => rows.map((row) => row.index)

describe('feed table view', () => {
  it('sorts numbers by value and keeps blanks last both ways', () => {
    expect(order(viewRows([...body], { column: 0, dir: 1 }, []))).toEqual([2, 0, 3, 1])
    expect(order(viewRows([...body], { column: 0, dir: -1 }, []))).toEqual([3, 0, 2, 1])
  })

  it('filters by typed text and unticked values', () => {
    expect(order(viewRows([...body], null, [[0, { text: '14' }]]))).toEqual([3])
    expect(order(viewRows([...body], null, [[0, { excluded: ['', '1200x628'] }]]))).toEqual([2, 3])
  })
})

it('headerRow skips a title line', () => {
  expect(headerRow([['', 'Campaign'], ['Version Name', 'Template'], ['a', '1x1']])).toBe(1)
  expect(headerRow([['', 'Campaign'], ['one', 'two']])).toBe(1)
  expect(headerRow([])).toBe(0)
})
