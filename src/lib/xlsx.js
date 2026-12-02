// Just enough XLSX: read the sheets as tables, and rewrite single cells in the
// original workbook so every other sheet and all formatting stay as they were.
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'

const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'

const parse = (bytes) => new DOMParser().parseFromString(strFromU8(bytes), 'application/xml')
const all = (node, tag) => [...node.getElementsByTagNameNS('*', tag)]

// "AC12" -> 28 (zero-based column)
const columnOf = (ref) =>
  [...ref.match(/^[A-Z]+/)[0]].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0) - 1

const letters = (column) => {
  let name = ''
  for (let n = column + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    name = String.fromCharCode(65 + ((n - 1) % 26)) + name
  }
  return name
}

// Text of a string item, without the phonetic guides some locales add.
const textOf = (node) =>
  all(node, 't')
    .filter((t) => t.parentNode.localName !== 'rPh')
    .map((t) => t.textContent)
    .join('')

function sheetPaths(files) {
  const rels = new Map(
    all(parse(files['xl/_rels/workbook.xml.rels']), 'Relationship').map((r) => [
      r.getAttribute('Id'),
      r.getAttribute('Target'),
    ]),
  )
  return all(parse(files['xl/workbook.xml']), 'sheet').map((sheet) => {
    const target = rels.get(sheet.getAttributeNS(REL, 'id'))
    return {
      name: sheet.getAttribute('name'),
      path: target.startsWith('/') ? target.slice(1) : `xl/${target}`,
    }
  })
}

// table[r][c] lines up with spreadsheet row r+1, so row numbers match Excel.
function readTable(xml, shared) {
  const table = []
  for (const row of all(xml, 'row')) {
    const cells = []
    for (const cell of all(row, 'c')) {
      const type = cell.getAttribute('t')
      const value = all(cell, 'v')[0]?.textContent ?? ''
      let text = value
      if (type === 's') text = shared[Number(value)] ?? ''
      else if (type === 'inlineStr') text = textOf(cell)
      cells[columnOf(cell.getAttribute('r'))] = text
    }
    table[Number(row.getAttribute('r')) - 1] = Array.from(cells, (c) => c ?? '')
  }
  return Array.from(table, (row) => row ?? [])
}

export function readWorkbook(bytes) {
  const files = unzipSync(bytes)
  const strings = files['xl/sharedStrings.xml']
  const shared = strings ? all(parse(strings), 'si').map(textOf) : []
  return sheetPaths(files).map((sheet) => ({ ...sheet, table: readTable(parse(files[sheet.path]), shared) }))
}

// edits: [{ row, column, value }], zero-based.
export function writeCells(bytes, sheetPath, edits) {
  const files = unzipSync(bytes)
  const xml = parse(files[sheetPath])
  const data = all(xml, 'sheetData')[0]

  for (const { row, column, value } of edits) {
    const ref = `${letters(column)}${row + 1}`
    const rowElement = all(data, 'row').find((r) => Number(r.getAttribute('r')) === row + 1)
    if (!rowElement) throw new Error(`Row ${row + 1} is not in the sheet.`)
    const cells = all(rowElement, 'c')
    let cell = cells.find((c) => c.getAttribute('r') === ref)
    if (!cell) {
      cell = xml.createElementNS(MAIN, 'c')
      cell.setAttribute('r', ref)
      rowElement.insertBefore(cell, cells.find((c) => columnOf(c.getAttribute('r')) > column) ?? null)
    }
    cell.setAttribute('t', 'inlineStr')
    cell.replaceChildren()
    const text = xml.createElementNS(MAIN, 't')
    text.setAttribute('xml:space', 'preserve')
    text.textContent = value
    const item = xml.createElementNS(MAIN, 'is')
    item.append(text)
    cell.append(item)
  }

  const out = new XMLSerializer().serializeToString(xml)
  files[sheetPath] = strToU8(out.startsWith('<?xml') ? out : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${out}`)
  return zipSync(files)
}
