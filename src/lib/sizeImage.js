// "One image per size": which image a size uses when there is no feed.

export const IMAGE_MODES = [
  ['all', 'One image for all sizes', 'Every image you add is shown on every size, to see whether it is enough.'],
  ['each', 'One image per size', 'Choose the image for each size (or name files by size). A size can be added again for another image.'],
]

// Whether a file name states these dimensions, e.g. "car_1440x1800.jpg".
export const namesSize = (name, { width, height }) =>
  new RegExp(`(?<!\\d)${width}\\s*[x×]\\s*${height}(?!\\d)`, 'i').test(name)

// The images a size shows, one entry per card ('' for a card still to choose). A size can be added
// again for a different image. Until the user chooses, every file whose name states the size gets
// a card. `picked` is the stored list; ids of removed images are dropped.
export function slotsForSize(versions, size, picked) {
  const stored = [picked ?? []].flat().filter((id) => id === '' || versions.some((version) => version.id === id))
  if (stored.length) return stored
  const named = versions.filter((version) => namesSize(version.name, size)).map((version) => version.id)
  return named.length ? named : ['']
}
