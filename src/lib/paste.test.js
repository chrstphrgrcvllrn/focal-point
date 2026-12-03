import { describe, expect, it } from 'vitest'
import { clipboardGrid, copyGrid, pasteTargets, rectangle } from './paste.js'

const size = { rows: 5, columns: 3 }
const area = rectangle({ row: 3, column: 1 }, { row: 1, column: 1 })

describe('paste', () => {
  it('takes plain text as one value, and a spreadsheet block as a grid', () => {
    expect(clipboardGrid('FIRST, SECOND\nTHIRD\n')).toEqual([['FIRST, SECOND\nTHIRD']])
    expect(clipboardGrid('a\tb\nc\td\n')).toEqual([['a', 'b'], ['c', 'd']])
    expect(clipboardGrid('a, 1\nb\n', '<table></table>')).toEqual([['a, 1'], ['b']])
    expect(clipboardGrid('')).toEqual([])
  })

  it('puts one value in every selected cell', () => {
    expect(pasteTargets([['x']], area, size)).toEqual([1, 2, 3].map((row) => ({ row, column: 1, value: 'x' })))
  })

  it('spills a larger block, stopping at the edge', () => {
    const targets = pasteTargets([['a', 'b', 'c']], rectangle({ row: 4, column: 1 }, { row: 4, column: 1 }), size)
    expect(targets.map((t) => t.value)).toEqual(['a', 'b'])
  })

  it('copies a block that pastes back the same', () => {
    const grid = [['one\ntwo', 'say "hi"'], ['', 'x']]
    expect(clipboardGrid(copyGrid(grid))).toEqual(grid)
  })
})
