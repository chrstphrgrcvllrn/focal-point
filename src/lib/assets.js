// Images other than the background: logo, car and stickers, from any workbook tab.
import { isNoImage } from './noimage.js'
import { fileKey, findImage, templateImage } from './template.js'

const NAMED = /^(logoImage|imgBackground|imgCar|imgSticker\d)$/

// The picture a table cell's value is matched to, or undefined. `keys` are the column's data names.
// A background has to be an added image; the others may also be the template's own file.
export function cellPicture(keys = [], value, uploads, template) {
  const field = keys.find((key) => template?.config[key]?.type === 'image') ?? keys.find((key) => NAMED.test(key))
  if (!field || !value || isNoImage(value)) return undefined
  const added = findImage(value, uploads)?.url
  if (added || keys.includes('imgBackground') || !template) return added
  return templateImage(template, value)
}

// What the rows ask for (backgrounds aside) that is neither added nor in the template.
export function missingAssets(rows, uploads, template) {
  if (!template) return []
  const fields = Object.entries(template.config)
    .filter(([name, field]) => field?.type === 'image' && name !== 'imgBackground')
    .map(([name]) => name)
  const found = new Map()
  for (const data of rows) {
    for (const field of fields) {
      const value = data[field]
      if (!value || isNoImage(value) || findImage(value, uploads) || templateImage(template, value)) continue
      found.set(fileKey(value), value.split(/[\\/]/).pop())
    }
  }
  return [...found.values()]
}
