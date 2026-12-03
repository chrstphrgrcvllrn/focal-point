// Copying and pasting a block of table cells. Cells are addressed by position in what is on screen:
// { row, column } counting the shown rows and shown columns.
import { parseCsv, toCsv } from './csv.js'

export const rectangle = (a, b) => ({
  top: Math.min(a.row, b.row), bottom: Math.max(a.row, b.row),
  left: Math.min(a.column, b.column), right: Math.max(a.column, b.column),
})

// What was copied, as rows of values. A spreadsheet block has tabs or comes with an HTML table;
// anything else is one value, line breaks and commas included.
export function clipboardGrid(text, html = '') {
  if (!text) return []
  if (!text.includes('\t') && !/<table/i.test(html)) return [[text.replace(/\r?\n$/, '')]]
  return parseCsv(text, '\t')
}

// Where each value goes: the block repeats to fill the selection, and spills past it when it is
// larger. `size` is how many rows and columns are on screen.
export function pasteTargets(grid, area, size) {
  if (!grid.length) return []
  const height = Math.min(Math.max(area.bottom - area.top + 1, grid.length), size.rows - area.top)
  const width = Math.min(Math.max(area.right - area.left + 1, ...grid.map((r) => r.length)), size.columns - area.left)
  return Array.from({ length: height }, (_, r) =>
    Array.from({ length: width }, (_, c) => {
      const line = grid[r % grid.length]
      return { row: area.top + r, column: area.left + c, value: line[c % line.length] }
    })).flat()
}

// Tab separated, quoted where a value has a break or a quote, as spreadsheets expect.
export const copyGrid = (grid) =>
  grid.map((row) => row.map((v) => (/["\t\r\n]/.test(v) ? toCsv([[v]]) : v)).join('\t')).join('\n')
