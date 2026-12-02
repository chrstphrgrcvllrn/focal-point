// Adding, duplicating and deleting feed rows. The uploaded file is never changed: `list` names
// the lines under the heading row, in order, each an original line number or
// { id, from, cells } for a new one (`from` is the original line it borrows its formatting from).
import { readFeed } from './csv.js'

export const originalList = (parsed) => parsed.table.map((_, i) => i).slice(parsed.header + 1)

// `parsed` comes from parseFeed. The result is the same shape with the rows as listed,
// plus `lines` and `added` (table line -> key of a new row).
export function arrangeRows(parsed, list) {
  if (!list) return parsed
  const start = parsed.header + 1
  const lines = list.map((item) => (typeof item === 'number' ? { from: item } : item))
  const table = [...parsed.table.slice(0, start), ...lines.map((line) => line.cells ?? parsed.table[line.from])]
  const next = readFeed(table)
  // Rows keep their keys, so edits stay with them when other rows come and go.
  const original = new Map(parsed.rows.map((row) => [row.index, row.key]))
  const rows = next.rows.map((row) => {
    const line = lines[row.index - start]
    return { ...row, key: line.id ? `added:${line.id}` : (original.get(line.from) ?? row.key) }
  })
  const added = new Map(lines.flatMap((line, i) => (line.id ? [[start + i, `added:${line.id}`]] : [])))
  return { ...parsed, ...next, rows, lines, added }
}

export const insertRow = (list, at, row) => [...list.slice(0, at), row, ...list.slice(at)]
export const removeRow = (list, at) => list.filter((_, i) => i !== at)

// Writes a cell of a new row, by its key.
export const setAddedCell = (list, key, column, value) =>
  list.map((item) => {
    if (typeof item === 'number' || `added:${item.id}` !== key) return item
    const cells = Array.from({ length: Math.max(item.cells.length, column + 1) }, (_, i) => item.cells[i] ?? '')
    cells[column] = value
    return { ...item, cells }
  })
