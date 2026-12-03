// The workbook's other tabs with their own edits, worked the same way as the ad version rows.
// Each tab keeps { content, rowList, rowHistory }; the uploaded file is never changed.
import { editRows, setCell } from './content.js'
import { readFeed } from './csv.js'
import { applyEdits } from './feed.js'
import { arrangeRows, insertRow, originalList, removeRow, setAddedCell } from './rows.js'

const none = { content: {}, rowList: null, rowHistory: [] }

// Every tab with sizes except `mainName`. `base` is the file's, `feed` has rows added or removed.
export function otherTabs(sheets, mainName, edits = {}) {
  return sheets.flatMap(({ name, path, table }) => {
    if (name === mainName) return []
    let base
    try {
      base = { ...readFeed(table), sheet: { name, path } }
    } catch {
      return [] // Not a tab with sizes.
    }
    const { content, rowList, rowHistory } = { ...none, ...edits[name] }
    return [{ name, base, feed: arrangeRows(base, rowList), content, rowList, rowHistory }]
  })
}

// The workbook's sheets as they now read.
export const editedSheets = (sheets, tabs) =>
  sheets.map((sheet) => {
    const tab = tabs.find((t) => t.name === sheet.name)
    return tab ? { ...sheet, table: applyEdits(tab.feed, {}, {}, tab.content).table } : sheet
  })

export const isEdited = (tab) => Boolean(tab.rowList) || applyEdits(tab.feed, {}, {}, tab.content).edits.length > 0

// A new row holds its own cells; an original row keeps its edits apart from the file.
export function editTabCell(tab, key, column, value) {
  if (key.startsWith('added:')) return { ...tab, rowList: setAddedCell(tab.rowList, key, column, value) }
  return { ...tab, content: setCell(tab.content, tab.feed, key, column, value) }
}

// `change` gets the current row list and returns the new one. Throws if no row has a size left.
function changeRows(tab, change) {
  const rowList = change(tab.rowList ?? originalList(tab.base))
  arrangeRows(tab.base, rowList)
  return { ...tab, rowList, rowHistory: [...tab.rowHistory, tab.rowList].slice(-20) }
}

// `index` is a table line; the new row goes under it. A copy takes what that line says now.
export function addTabRow(tab, index, copy, id) {
  const at = index - tab.base.header - 1
  const { table } = applyEdits(tab.feed, {}, {}, tab.content)
  const width = Math.max(table[tab.feed.header].length, table[index].length)
  const cells = Array.from({ length: width }, (_, i) => (copy ? (table[index][i] ?? '') : ''))
  return changeRows(tab, (list) => {
    const item = list[at]
    return insertRow(list, at + 1, { id, from: typeof item === 'number' ? item : item.from, cells })
  })
}

export const deleteTabRow = (tab, index) => changeRows(tab, (list) => removeRow(list, index - tab.base.header - 1))

export const undoTabRows = (tab) => ({ ...tab, rowList: tab.rowHistory.at(-1) ?? null, rowHistory: tab.rowHistory.slice(0, -1) })

export const rowsOf = (tab) => editRows(tab.feed, tab.content)
