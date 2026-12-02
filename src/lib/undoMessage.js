// What undoing a row's edits changed back. `edited` and `restored` are that sheet line before
// and after, `headings` the column names, `row` the number shown in the table.
const shown = (value = '') => {
  const text = value.trim()
  if (!text) return '(blank)'
  return `“${text.length > 40 ? `${text.slice(0, 40)}…` : text}”`
}

export function undoMessage(row, headings, edited, restored, limit = 4) {
  const width = Math.max(edited.length, restored.length)
  const changes = Array.from({ length: width }, (_, i) => i)
    .filter((i) => (edited[i] ?? '') !== (restored[i] ?? ''))
    .map((i) => `${headings[i] || `Column ${i + 1}`}: ${shown(edited[i])} removed, back to ${shown(restored[i])}`)
  const more = changes.length - limit
  return [`Edit on row ${row} undone.`, ...changes.slice(0, limit), ...(more > 0 ? [`and ${more} more.`] : [])].join('\n')
}
