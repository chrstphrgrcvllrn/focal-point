import { describe, expect, it } from 'vitest'
import { comboTabs } from './combine.js'
import { addTabRow, deleteTabRow, editTabCell, editedSheets, isEdited, otherTabs, undoTabRows } from './tabEdits.js'

const sheets = [
  { name: 'ad version', path: 'a', table: [['Version Name', 'Template'], ['A', '1440x1440']] },
  { name: 'offer', path: 'b', table: [['Version Name', 'Template', 'offerText01'], ['NU', '1440x1440', '']] },
  { name: 'notes', path: 'c', table: [['hello']] },
]
const open = (edits) => otherTabs(sheets, 'ad version', edits)[0]
const combos = (tab) => comboTabs(editedSheets(sheets, [open({ offer: tab })]), 'ad version')[0].options

describe('other tabs', () => {
  it('are the ones with sizes, unedited to start', () => {
    expect(otherTabs(sheets, 'ad version').map((t) => [t.name, isEdited(t)])).toEqual([['offer', false]])
  })

  it('feeds an edited cell to the combination, and forgets one put back', () => {
    const tab = open()
    const typed = editTabCell(tab, tab.feed.rows[0].key, 2, 'FROM 999')
    expect(combos(typed)[0].sizes['1440x1440']).toEqual({ offerText01: 'FROM 999' })
    expect(isEdited(open({ offer: typed }))).toBe(true)
    expect(editTabCell(typed, tab.feed.rows[0].key, 2, '').content).toEqual({})
  })

  it('duplicates a row into a new option, then undoes it', () => {
    const copy = addTabRow(open(), 1, true, 'x')
    const named = editTabCell(open({ offer: copy }), 'added:x', 0, 'SALE')
    expect(combos(named).map((o) => o.name)).toEqual(['NU', 'SALE'])
    expect(undoTabRows(named).rowList).toBe(null)
  })

  it('refuses to delete the last row with a size', () => {
    expect(() => deleteTabRow(open(), 1)).toThrow()
  })
})
