// A Hoxton workbook splits a creative over its tabs: an "ad version" row, plus one option from
// each of the other tabs (brand, offer, guide…). Each option has a line per size.
import { readFeed } from './csv.js'

const IDENTITY = /^(version name|template|width x height|size)$/i
const sizeKey = (row) => `${row.width}x${row.height}`
const GUIDE = /^(safeZone|carPositional|grid|spacer)Guide$/i

// An option named "show" or "hide" with none of its guide cells filled in means that for every
// guide column of its tab. Filled cells are taken as written.
function guidesFromName(name, sizes, columns) {
  const value = { show: 'Show', hide: 'Hide' }[name.trim().toLowerCase()]
  const guides = columns.filter((c) => GUIDE.test(c))
  if (!value || Object.values(sizes).some((values) => guides.some((c) => values[c]))) return sizes
  return Object.fromEntries(
    Object.entries(sizes).map(([size, values]) => [size, { ...values, ...Object.fromEntries(guides.map((c) => [c, value])) }]),
  )
}

// The other tabs and their options: [{ name, options: [{ name, sizes: { WxH: { column: value } } }] }].
export function comboTabs(sheets, mainName) {
  return sheets.flatMap(({ name, table }) => {
    if (name === mainName) return []
    let parsed
    try {
      parsed = readFeed(table)
    } catch {
      return [] // Not a tab with sizes.
    }
    const columns = parsed.table[parsed.header].map((c) => c.trim()).filter((c) => c && !IDENTITY.test(c))
    const options = new Map()
    for (const row of parsed.rows) {
      if (!row.data.name) continue
      if (!options.has(row.data.name)) options.set(row.data.name, {})
      options.get(row.data.name)[sizeKey(row)] = Object.fromEntries(
        columns.filter((c) => row.data[c]).map((c) => [c, row.data[c]]),
      )
    }
    return options.size
      ? [{ name, options: [...options].map(([option, sizes]) => ({ name: option, sizes: guidesFromName(option, sizes, columns) })) }]
      : []
  })
}

// The option in use per tab. A tab with a single option has nothing to choose; others stay
// blank until picked.
export const pickedOptions = (tabs, saved = {}) =>
  Object.fromEntries(
    tabs.map(({ name, options }) => {
      const only = options.length === 1 ? options[0].name : ''
      return [name, options.some((o) => o.name === saved[name]) ? saved[name] : only]
    }),
  )

const chosen = (tabs, picks) =>
  tabs.flatMap((tab) => {
    const option = tab.options.find((o) => o.name === picks[tab.name])
    return option ? [{ tab: tab.name, option }] : []
  })

// Merged rows are kept, so picking on one banner doesn't rebuild the others' previews.
const merged = new WeakMap()

function combineRow(row, tabs, picks) {
  const options = chosen(tabs, picks)
  if (!options.length) return row
  if (!merged.has(row)) merged.set(row, new Map())
  const cache = merged.get(row)
  const id = JSON.stringify(options.map(({ tab, option }) => [tab, option.name, option.sizes[sizeKey(row)]]))
  if (!cache.has(id)) {
    const data = { ...row.data }
    for (const { option } of options) {
      for (const [column, value] of Object.entries(option.sizes[sizeKey(row)] ?? {})) {
        if (!data[column]) data[column] = value
      }
    }
    cache.set(id, { ...row, data })
  }
  return cache.get(id)
}

// Each row with its own chosen options' values for its size. What the row says itself wins.
// `saved` is rowKey -> { tab: option }.
export const combineRows = (rows, tabs, saved = {}) =>
  rows.map((row) => combineRow(row, tabs, pickedOptions(tabs, saved[row.key])))

export const isEmptyOption = (option) => Object.values(option.sizes).every((values) => !Object.keys(values).length)

// Options chosen on any banner that can't change how it looks: no values, or only naming_ ones.
// `picks` is one { tab: option } per banner.
export const unseenPicks = (tabs, picks) =>
  tabs.flatMap(({ name, options }) => {
    const used = new Set(picks.map((p) => p[name]))
    return options.flatMap((option) => {
      if (!used.has(option.name)) return []
      if (isEmptyOption(option)) return [{ tab: name, option: option.name, why: 'empty' }]
      const columns = Object.values(option.sizes).flatMap(Object.keys)
      return columns.every((c) => /^naming_/i.test(c)) ? [{ tab: name, option: option.name, why: 'naming only' }] : []
    })
  })
