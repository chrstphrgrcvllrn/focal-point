// An uploaded feed is { name, text } for CSV, or { name, xlsx: base64 } for a workbook.
import { editRows } from './content.js'
import { parseCsv, readFeed, toCsv } from './csv.js'
import { globalValue } from './global.js'
import { mergeCss } from './gradient.js'
import { withBackground } from './position.js'
import { arrangeSheet, readWorkbook, writeCells } from './xlsx.js'

const toBase64 = (bytes) => {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(binary)
}
const fromBase64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))

// Hoxton workbooks have other sheets with a size column too, so "ad version" wins.
export function pickFeedSheet(sheets) {
  const preferred = [...sheets].sort((a, b) => /ad\s*version/i.test(b.name) - /ad\s*version/i.test(a.name))
  for (const sheet of preferred) {
    try {
      readFeed(sheet.table)
      return sheet
    } catch {
      // Not a feed sheet.
    }
  }
  throw new Error('No sheet has a "Template" or "width x height" column with sizes.')
}

export async function loadFeedFile(file) {
  if (/\.xls$/i.test(file.name)) throw new Error('Old .xls files are not supported. Save it as .xlsx or .csv.')
  if (/\.xlsx$/i.test(file.name)) {
    return { name: file.name, xlsx: toBase64(new Uint8Array(await file.arrayBuffer())) }
  }
  return { name: file.name, text: await file.text() }
}

export function parseFeed(feed) {
  if (!feed.xlsx) return readFeed(parseCsv(feed.text))
  const sheet = pickFeedSheet(readWorkbook(fromBase64(feed.xlsx)))
  return { ...readFeed(sheet.table), sheet: { name: sheet.name, path: sheet.path } }
}

// Every tab of a workbook, in its own order. A CSV has none.
export const listSheets = (feed) => (feed.xlsx ? readWorkbook(fromBase64(feed.xlsx)) : [])

// The sheet with edited content, moved rows' focalPoint and gradients written in.
// `parsed` comes from parseFeed; `moved`, `gradients` and `content` are keyed by row key.
export function applyEdits(parsed, moved, gradients = {}, content = {}) {
  const cells = new Map() // one value per cell, the later one winning
  for (const row of editRows(parsed, content)) {
    const add = (column, value) => cells.set(`${row.index}:${column}`, { key: row.key, row: row.index, column, value })
    for (const [column, value] of Object.entries(content[row.key] ?? {})) add(Number(column), value)
    if (moved[row.key] && parsed.focalColumn >= 0) {
      // A blank cell shows the global CSS, so the new position goes on top of that.
      const css = row.data.focalPoint || globalValue(parsed, row.data, parsed.table[parsed.header][parsed.focalColumn])
      add(parsed.focalColumn, withBackground(css, moved[row.key]))
    }
    if (gradients[row.key] && parsed.cssColumn >= 0) {
      const before = row.data.css_version || globalValue(parsed, row.data, 'css_version')
      const after = mergeCss(before, gradients[row.key])
      if (after !== before) add(parsed.cssColumn, after)
    }
  }
  const edits = [...cells.values()]
  const table = parsed.table.map((line) => [...line])
  for (const { row, column, value } of edits) {
    // Short rows in a sheet need the gap filled before the new cell.
    while (table[row].length < column) table[row].push('')
    table[row][column] = value
  }
  return { table, edits }
}

// The uploaded file with those edits; everything else is untouched. `others` are the workbook's
// other tabs as { feed, content }.
export function updatedFeed(feed, parsed, moved, gradients, content, others = []) {
  const { table, edits } = applyEdits(parsed, moved, gradients, content)
  const name = feed.name.replace(/(\.[a-z]+)?$/i, `_updated.${feed.xlsx ? 'xlsx' : 'csv'}`)
  if (feed.xlsx) {
    const write = (source, sheet, cells) => {
      const arranged = sheet.lines ? arrangeSheet(source, sheet.sheet.path, sheet.header, sheet.lines) : source
      return cells.length ? writeCells(arranged, sheet.sheet.path, cells) : arranged
    }
    const bytes = others.reduce(
      (source, other) => write(source, other.feed, applyEdits(other.feed, {}, {}, other.content).edits),
      write(fromBase64(feed.xlsx), parsed, edits),
    )
    return { name, blob: new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }) }
  }
  return { name, blob: new Blob([`﻿${toCsv(table)}`], { type: 'text/csv' }) }
}
