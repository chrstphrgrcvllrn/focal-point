// A zipped template, read into the same list of files a folder upload gives.
import { unzipSync } from 'fflate'

const WANTED = /\.(png|jpe?g|gif|svg|webp|woff2?|otf|ttf|css)$|(^|\/)(index\.html|hoxton\.json)$/i
const JUNK = /(^|\/)(__MACOSX\/|\.)/ // macOS resource forks and hidden files
const TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' }

// Each file is named by its path inside the zip. A template whose index.html sits at the top has no
// folder to be named after, so it goes under the zip's own name.
export function unzipTemplate(bytes, zipName) {
  let entries
  try {
    entries = unzipSync(bytes, { filter: (file) => WANTED.test(file.name) && !JUNK.test(file.name) })
  } catch {
    throw new Error(`Could not open ${zipName}. Is it a .zip file?`)
  }
  const prefix = entries['index.html'] ? `${zipName.replace(/\.zip$/i, '')}/` : ''
  return Object.entries(entries).map(([path, data]) =>
    new File([data], `${prefix}${path}`, { type: TYPES[path.split('.').pop().toLowerCase()] ?? '' }))
}
