import { expect, it } from 'vitest'
import { undoMessage } from './undoMessage.js'

it('names the row, column and both values', () => {
  expect(undoMessage(3, ['Name', 'Copy'], ['a', 'New'], ['a', ''])).toBe(
    'Edit on row 3 undone.\nCopy: “New” removed, back to (blank)',
  )
})

it('shortens a long list and long values', () => {
  const text = undoMessage(4, ['A', 'B'], ['x'.repeat(60), 'y'], ['', ''], 1)
  expect(text).toContain(`“${'x'.repeat(40)}…”`)
  expect(text).toContain('and 1 more.')
})
