// The optional global workbook: the same tabs as the feed, with one row per Version Name and no
// size column. A blank cell in the feed takes the global value of its tab and Version Name. A
// value in the feed always wins, and nothing from here is written into the download.
import { parseCsv } from './csv.js'
import { listSheets } from './feed.js'

const normal = (text) => String(text ?? '').replace(/\s+/g, ' ').trim().toLowerCase()
const SIZE = ['template', 'width x height', 'size']
const NAME = 'version name'

const headerOf = (table) => table.findIndex((row) => row.some((cell) => normal(cell) === NAME))

// One tab: Version Name -> Map(heading in lower case -> { heading, value }).
function readTab(table, header) {
  const headings = table[header].map((cell) => cell.trim())
  const nameColumn = headings.findIndex((heading) => normal(heading) === NAME)
  const versions = new Map()
  for (const row of table.slice(header + 1)) {
    const name = (row[nameColumn] ?? '').trim()
    if (!name) continue
    const values = versions.get(name) ?? new Map()
    headings.forEach((heading, j) => {
      const value = (row[j] ?? '').trim()
      if (j !== nameColumn && heading && value) values.set(normal(heading), { heading, value })
    })
    versions.set(name, values)
  }
  return versions
}

// `file` is as loadFeedFile gives it. Returns Map(tab name in lower case -> tab). A CSV has one
// tab, named ''.
export function readGlobal(file) {
  const sheets = file.xlsx ? listSheets(file) : [{ name: '', table: parseCsv(file.text) }]
  const tabs = new Map()
  for (const { name, table } of sheets) {
    const header = headerOf(table)
    if (header < 0) continue
    if (table[header].some((cell) => SIZE.includes(normal(cell)))) {
      throw new Error('This file has a size column, so add it as the Feed. The global file has one row per Version Name.')
    }
    tabs.set(normal(name), readTab(table, header))
  }
  if (!tabs.size) throw new Error('No sheet has a "Version Name" column.')
  return tabs
}

// The global tab that goes with the feed's `name` tab. `main` is the tab the previews are rows of.
export const globalTab = (global, name, main = false) =>
  global?.get(normal(name)) ?? (main ? (global?.get('') ?? global?.get('ad version')) : undefined)

const valuesFor = (parsed, name) => parsed.global?.get(String(name ?? '').trim())

// What the global file says for this column of a row, or ''.
export const globalValue = (parsed, data, heading) => valuesFor(parsed, data.name)?.get(normal(heading))?.value ?? ''

// Rows with their blank values filled from `parsed.global`. Rows with nothing to take are kept
// as they are.
export function inheritRows(parsed, rows) {
  if (!parsed.global) return rows
  const headings = parsed.table[parsed.header].map(normal)
  return rows.map((row) => {
    let data
    for (const [key, { heading, value }] of valuesFor(parsed, row.data.name) ?? []) {
      const column = headings.indexOf(key)
      const names = column >= 0 ? parsed.keys[column] : [heading]
      if (names.some((name) => row.data[name])) continue
      data ??= { ...row.data }
      for (const name of names) data[name] = value
    }
    return data ? { ...row, data } : row
  })
}

// The blank cells of `table` that show a global value: Map("line:column" -> value).
export function inheritedCells(parsed, table) {
  const cells = new Map()
  if (!parsed.global) return cells
  const headings = table[parsed.header].map(normal)
  const nameColumn = headings.indexOf(NAME)
  table.slice(parsed.header + 1).forEach((row, i) => {
    const line = parsed.header + 1 + i
    const values = valuesFor(parsed, row[nameColumn])
    headings.forEach((heading, column) => {
      const found = values?.get(heading)
      if (found && !(row[column] ?? '').trim()) cells.set(`${line}:${column}`, found.value)
    })
  })
  return cells
}

// The workbook's other sheets with their blank cells filled, for the options previews pick from.
// A column only the global file has is added.
export function filledSheets(sheets, global) {
  if (!global) return sheets
  return sheets.map((sheet) => {
    const versions = global.get(normal(sheet.name))
    const header = headerOf(sheet.table)
    if (!versions || header < 0) return sheet
    const headings = sheet.table[header].map((cell) => cell.trim())
    for (const values of versions.values()) {
      for (const [key, { heading }] of values) if (!headings.some((h) => normal(h) === key)) headings.push(heading)
    }
    const nameColumn = headings.findIndex((heading) => normal(heading) === NAME)
    const table = sheet.table.map((row, line) => {
      if (line === header) return headings
      const values = line > header && versions.get((row[nameColumn] ?? '').trim())
      if (!values) return row
      return headings.map((heading, j) => (row[j] ?? '').trim() || (values.get(normal(heading))?.value ?? ''))
    })
    return { ...sheet, table }
  })
}
