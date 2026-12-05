// Editing one banner's content: a feed row's cells, or template fields for a size without a feed.

// A feed with the edited cells applied to its rows. `content` is rowKey -> {columnIndex: value}.
export function editRows(parsed, content) {
  return parsed.rows.map((row) => {
    const edits = content[row.key]
    if (!edits) return row
    const data = { ...row.data }
    for (const [column, value] of Object.entries(edits)) {
      for (const key of parsed.keys[column] ?? []) data[key] = value
    }
    const size = /(\d{2,5})\s*[x×]\s*(\d{2,5})/i.exec(data.size ?? '')
    return {
      ...row,
      data,
      ...(size && { width: Number(size[1]), height: Number(size[2]) }),
      set: data.set && data.set !== row.data.set ? data.set : row.set,
    }
  })
}

// The elements changed on one banner, for its caption: each edited cell (by the sheet's column
// name) or template field. `id` is the cell's key in the content; the dragged position has none.
// The position says where it is written: the sheet's focalPoint column,
// or without a feed the imgBackground CSS. `position` is that CSS, for a dragged image.
export function editedElements(card, headings = [], focalColumn = -1, position) {
  const focal = card.data && focalColumn >= 0 ? headings[focalColumn]?.trim() || 'focalPoint' : ''
  const where = !card.data ? 'imgBackground CSS' : focal || 'no focalPoint column, not in the download'
  const cells = Object.entries(card.content ?? {})
    // A dragged position replaces what was typed into focalPoint.
    .filter(([id]) => !(card.edited && focal && Number(id) === focalColumn))
    .map(([id, value]) => {
      if (!card.data) return { id, name: id, value }
      if (focal && Number(id) === focalColumn) return { id, name: `Image position (${focal})`, value }
      return { id, name: headings[id]?.trim() || `Column ${Number(id) + 1}`, value }
    })
  return card.edited ? [{ name: `Image position (${where})`, value: position }, ...cells] : cells
}

// Content after typing into one cell. A value put back to the sheet's own is dropped.
export function setCell(content, parsed, key, column, value) {
  const row = parsed.rows.find((r) => r.key === key)
  const cells = { ...content[key], [column]: value }
  if (value === (parsed.table[row.index][column] ?? '')) delete cells[column]
  const next = { ...content, [key]: cells }
  if (!Object.keys(cells).length) delete next[key]
  return next
}

const FIRST = ['copyHeading', 'copyLegal', 'imgBackground', 'ad_platform']
const rank = (name) => {
  const i = FIRST.indexOf(name)
  if (i >= 0) return i
  return name.startsWith('naming_') ? 100 : 50
}

// Hoxton arrays are written in feeds by their label.
function control(name, config) {
  const type = config[name]?.type
  if (type === 'array') return { type: 'select', options: config[name].value.map((o) => o.label) }
  if (name === 'imgBackground') return { type: 'image' }
  if (type === 'css' || type === 'text' || /^copy|^css_/i.test(name)) return { type: 'area' }
  return { type: 'line' }
}

// These identify the row or are set by dragging.
const LOCKED = /^(template|size|width x height|version name|naming_adversion|focalpoint)\b/i

export function feedFields(parsed, row, edits, config) {
  return parsed.table[parsed.header]
    .map((label, column) => {
      const keys = parsed.keys[column]
      if (!keys || LOCKED.test(label.trim())) return null
      // The template's name for the column, which a matrix sheet may call something else.
      const name = keys.find((key) => config[key]) ?? keys.at(-1)
      const original = row.data[keys[0]] ?? ''
      return { id: String(column), name, label: label.trim(), original, value: edits?.[column] ?? original, ...control(name, config) }
    })
    .filter(Boolean)
    .sort((a, b) => rank(a.name) - rank(b.name))
}

const TEMPLATE_FIELDS = [
  'copyHeading', 'copyLegal', 'colorHeading', 'colorLegal', 'shadowHeading', 'shadowLegal',
  'layoutOption', 'templateLayout', 'textFont', 'css_version',
]

export function templateFields(edits, config) {
  return TEMPLATE_FIELDS.filter((name) => config[name]).map((name) => {
    const { type, value } = config[name]
    // Without a feed the template keeps its own copy, so unedited fields are left out.
    const original = type === 'array' ? '' : String(value ?? '')
    return { id: name, name, label: name, original, value: edits?.[name] ?? original, ...control(name, config) }
  })
}

// The template's reportingLabel filled in for one banner: {width}, {height} and the row's naming_
// cells. A blank one takes the template's default, so what is still to fill shows as {…}.
export function reportingLabel(config, data, size) {
  const pattern = typeof config.reportingLabel === 'string' ? config.reportingLabel : ''
  return pattern.replace(/\{(\w+)\}/g, (whole, name) => {
    if (name === 'width' || name === 'height') return size[name]
    return data[name] || config[name]?.value || whole
  })
}
