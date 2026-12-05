// The ":hoxton/…" paths the feed gives each added picture, to check the match made by file name.
import { findImage } from './template.js'

const PICTURE = /^(img|logo)/i

// `values` are { column: value } maps: feed rows and tab options. `items` are added pictures,
// matched as the previews match them. Returns Map(item id -> paths, in the order met).
export function usedPaths(values, items, columns = PICTURE) {
  const matched = new Map() // value -> item id, so each is looked up once
  const paths = new Map()
  for (const data of values) {
    for (const [column, value] of Object.entries(data)) {
      if (!value || !columns.test(column)) continue
      if (!matched.has(value)) matched.set(value, findImage(value, items)?.id)
      const id = matched.get(value)
      if (!id) continue
      const found = paths.get(id) ?? []
      if (!found.includes(value)) paths.set(id, [...found, value])
    }
  }
  return paths
}
