// A platform only uses some sizes. Its other rows get noimage.png instead of a background.
import { editRows, setCell } from './content.js'
import { inheritRows } from './global.js'
import { PLATFORMS, platformOf } from './platforms.js'

export const NO_IMAGE = 'noimage.png'

export const isNoImage = (value = '') => /(^|\/)no[_-]?image\.[a-z]+$/i.test(value.trim())

export const PLATFORM_SIZES = Object.fromEntries(
  Object.entries(PLATFORMS).map(([platform, sizes]) => [platform, sizes.map(([, size]) => size)]),
)

export { platformOf }

// The sheet's image columns, such as imgBackground, imgCar and the stickers.
export const imageElements = (feed) =>
  Object.entries(feed.keys).flatMap(([column, keys]) => {
    const name = keys.find((key) => /^img/i.test(key))
    return name ? [{ name, column: Number(column) }] : []
  })

// Whether any of these elements is noimage.png on a row.
export const usesNoImage = (data, names) => names.some((name) => isNoImage(data[name]))

// Whether a row still has one of these elements to set.
export const needsNoImage = (data, names) => names.some((name) => !isNoImage(data[name]))

// Rows, as edited, whose platform doesn't use their size.
export const unusedRows = (feed, content) =>
  inheritRows(feed, editRows(feed, content))
    .map((row) => ({ ...row, platform: platformOf(row.data.name) ?? platformOf(row.data.naming_adVersion) }))
    .filter((row) => row.platform && !PLATFORM_SIZES[row.platform].includes(`${row.width}x${row.height}`))

// Content with `path` (the noimage file's Hoxton path) typed into those columns of each row. The
// uploaded file is not changed.
export const setNoImage = (feed, content, rows, columns, path) =>
  rows.reduce((next, row) => columns.reduce((cells, column) => setCell(cells, feed, row.key, column, path), next), content)
