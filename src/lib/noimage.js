// A platform only uses some sizes. Its other rows get noimage.png instead of a background.
import { editRows, setCell } from './content.js'

export const NO_IMAGE = 'noimage.png'

export const isNoImage = (value = '') => /(^|\/)no[_-]?image\.[a-z]+$/i.test(value.trim())

export const PLATFORM_SIZES = {
  Meta: ['1440x1440', '1440x1800', '1440x2560'],
  LinkedIn: ['1200x628', '1200x1200', '1200x1600'],
  Pinterest: ['1000x1500'],
}

// Read from the name, e.g. "See-1-LinkedIn_Defender_…". Other names belong to no platform.
export function platformOf(name = '') {
  const found = /(?:^|[-_ ])(meta|linkedin|pinterest)(?=[-_ ]|$)/i.exec(name)
  return found && Object.keys(PLATFORM_SIZES).find((p) => p.toLowerCase() === found[1].toLowerCase())
}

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
  editRows(feed, content)
    .map((row) => ({ ...row, platform: platformOf(row.data.name) ?? platformOf(row.data.naming_adVersion) }))
    .filter((row) => row.platform && !PLATFORM_SIZES[row.platform].includes(`${row.width}x${row.height}`))

// Content with `path` (the noimage file's Hoxton path) typed into those columns of each row. The
// uploaded file is not changed.
export const setNoImage = (feed, content, rows, columns, path) =>
  rows.reduce((next, row) => columns.reduce((cells, column) => setCell(cells, feed, row.key, column, path), next), content)
