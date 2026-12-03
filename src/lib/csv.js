export function parseCsv(input, separator) {
  const text = input.replace(/^﻿/, '')
  const delimiter = separator ?? (text.split('\n')[0].includes('\t') ? '\t' : ',')
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (text[i + 1] === '"') cell += text[++i]
      else quoted = false
    } else if (c === '"' && cell === '') quoted = true
    else if (c === delimiter) {
      row.push(cell)
      cell = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      rows.push([...row, cell])
      row = []
      cell = ''
    } else cell += c
  }
  if (cell !== '' || row.length) rows.push([...row, cell])
  return rows
}

export const toCsv = (table) =>
  table
    .map((row) => row.map((cell) => (/[",\r\n\t]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell)).join(','))
    .join('\r\n')

// Column names used by the Hoxton ad-version export and by the matrix sheet.
const ALIASES = {
  size: ['template', 'width x height', 'size'],
  name: ['version name'],
  set: ['naming_adversion'],
  copyHeading: ['copyheading', 'headline'],
  copyLegal: ['copylegal', 'legal'],
  imgBackground: ['imgbackground', 'image link'],
  focalPoint: ['focalpoint'],
}

const normal = (text) => String(text).replace(/\s+/g, ' ').trim().toLowerCase()

// Takes a table: from parseCsv or from a workbook sheet.
export function readFeed(table) {
  const header = table.findIndex((row) => row.some((cell) => ALIASES.size.includes(normal(cell))))
  if (header < 0) throw new Error('No header row with a "Template" or "width x height" column.')
  const names = table[header].map((cell) => cell.trim())
  const lower = table[header].map(normal)
  const column = (field) => {
    for (const alias of ALIASES[field]) {
      const i = lower.findIndex((name) => name === alias || name.startsWith(`${alias} (`))
      if (i >= 0) return i
    }
    return -1
  }

  const isMatrix = lower.includes('image link')
  const carried = {}
  const seen = {}
  // column -> the data names it fills: the template's alias first, then the header's own name.
  const keys = {}
  names.forEach((name, j) => {
    if (name) keys[j] = [name]
  })
  for (const field of Object.keys(ALIASES)) {
    const j = column(field)
    if (j >= 0 && keys[j] && !keys[j].includes(field)) keys[j].unshift(field)
  }

  const rows = table
    .slice(header + 1)
    .map((cells, i) => {
      const data = {}
      names.forEach((name, j) => {
        if (name) data[name] = (cells[j] ?? '').trim()
      })
      for (const field of Object.keys(ALIASES)) {
        const j = column(field)
        if (j >= 0) data[field] = (cells[j] ?? '').trim()
      }
      const found = /(\d{2,5})\s*[x×]\s*(\d{2,5})/i.exec(data.size ?? '')
      if (!found) return null
      const set = data.set || (data.name ?? '').replace(/^.*?-\d-/, '') || data.imgBackground || 'Feed'
      // A matrix sheet states image and copy once per creative: carry them to its other sizes.
      if (isMatrix) {
        // The same creative is listed per platform: "Meta_X", "LinkedIn_X", "Pinterest_X".
        const memo = (carried[set.replace(/^(meta|linkedin|pinterest|tiktok)_/i, '')] ??= {})
        for (const field of ['imgBackground', 'copyHeading', 'copyLegal']) {
          if (data[field]) memo[field] = data[field]
          else data[field] = memo[field] ?? ''
        }
      }
      const [width, height] = [Number(found[1]), Number(found[2])]
      // Stable across re-uploads of an updated sheet.
      const base = `${data.name || set}|${width}x${height}`
      seen[base] = (seen[base] ?? 0) + 1
      const index = header + 1 + i
      return { key: `${base}|${seen[base]}`, n: index + 1, index, width, height, set, data }
    })
    .filter(Boolean)
  if (!rows.length) throw new Error('No rows with a size such as 1440x1440.')
  return { table, header, rows, keys, focalColumn: column('focalPoint'), cssColumn: lower.indexOf('css_version') }
}
