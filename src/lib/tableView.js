// Which lines of the Feed table to show, in what order. `body` is [{ cells, index }];
// `sort` is { column, dir: 1 | -1 } or null; `filters` is [[column, { text, excluded }]].
export function viewRows(body, sort, filters) {
  const value = (row, column) => (row.cells[column] ?? '').trim()
  const rows = body.filter((row) =>
    filters.every(([column, { text = '', excluded = [] }]) => {
      const cell = value(row, column)
      return cell.toLowerCase().includes(text.toLowerCase()) && !excluded.includes(cell)
    }),
  )
  if (!sort) return rows
  // Numbers inside text sort by value (628 before 1200); blanks always go last.
  return rows.sort((a, b) => {
    const [x, y] = [value(a, sort.column), value(b, sort.column)]
    if (!x || !y) return Number(!x) - Number(!y)
    return sort.dir * x.localeCompare(y, undefined, { numeric: true })
  })
}

export const isFiltering = (filter) => Boolean(filter?.text || filter?.excluded?.length)

// Spreadsheet column letters: 0 -> A, 26 -> AA.
export const letters = (i) => (i >= 26 ? letters(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26))

// Saved sort and filters go by column heading; they only count while that column is shown.
export function applyView(rows, columns, title, sort, filters) {
  const column = (name) => columns.find((i) => title(i) === name)
  const active = Object.entries(filters).filter(([name, filter]) => column(name) !== undefined && isFiltering(filter))
  const sorting = sort && column(sort.title) !== undefined ? { column: column(sort.title), dir: sort.dir } : null
  const body = viewRows(rows, sorting, active.map(([name, filter]) => [column(name), filter]))
  return { body, filtered: active.length > 0, changed: Boolean(sorting) || active.length > 0 }
}

export const columnValues = (rows, column) =>
  [...new Set(rows.map((row) => (row.cells[column] ?? '').trim()))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

// The heading row of a workbook tab: the one naming "Template" or "Version Name",
// else the first with more than one value (a title line has only one).
export function headerRow(table) {
  const named = table.findIndex((row) => row.some((cell) => /^(template|version name|width x height)$/i.test(cell.trim())))
  if (named >= 0) return named
  return Math.max(0, table.findIndex((row) => row.filter((cell) => cell.trim()).length > 1))
}
