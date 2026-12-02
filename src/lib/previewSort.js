// How previews are ordered and grouped: by 'size', 'image' file name or 'name' (Version Name).
const compare = (a, b) => a.localeCompare(b, undefined, { numeric: true })
const bySize = (a, b) => a.size.width - b.size.width || a.size.height - b.size.height
const byRow = (a, b) => (a.row ?? 0) - (b.row ?? 0)

export const groupName = (card, sortBy) =>
  sortBy === 'size' ? card.size.label : sortBy === 'image' ? card.name || 'No image named' : card.title

export const previewOrder = (sortBy) => (a, b) =>
  (sortBy === 'size' ? 0 : compare(groupName(a, sortBy), groupName(b, sortBy))) || bySize(a, b) || byRow(a, b)
