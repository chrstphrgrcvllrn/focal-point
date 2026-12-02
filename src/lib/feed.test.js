import { describe, expect, it } from 'vitest'
import { applyEdits, parseFeed } from './feed.js'
import { toCss } from './position.js'

describe('updated feed', () => {
  const parsed = parseFeed({ name: 'f.csv', text: 'Template,focalPoint\n1440x1440,old\n1200x628,' })
  const position = { x: 1, y: 2, r: 0, scale: 1 }

  it('changes only the edited row and keeps the original', () => {
    const { table, edits } = applyEdits(parsed, { [parsed.rows[1].key]: position })
    expect(table[1][1]).toBe('old')
    expect(table[2][1]).toBe(toCss(position))
    expect(edits.map((e) => e.row)).toEqual([2])
    expect(parsed.table[2][1]).toBe('')
  })

  it('writes nothing when the sheet has no focalPoint column', () => {
    const plain = parseFeed({ name: 'f.csv', text: 'Template\n1440x1440' })
    expect(applyEdits(plain, { [plain.rows[0].key]: position }).edits).toEqual([])
  })
})
