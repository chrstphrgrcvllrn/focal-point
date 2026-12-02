import { carBox } from '../data/presets.js'
import { extensionFor } from './extension.js'
import { coverPosition, findRef, layoutBox, parsePosition } from './position.js'
import { findImage } from './template.js'

// A card showing `after`, with the verdict for it.
export function withPosition(card, after) {
  const fit = card.box.fit ?? 1
  const shortfall = extensionFor(card.box, card.size, after)
  return {
    ...card,
    after,
    stretch: after.scale * fit,
    extension: Object.fromEntries(Object.entries(shortfall).map(([side, px]) => [side, Math.ceil(px / fit)])),
  }
}

// Every added image on every size of a preset set.
export const sizeCards = (state, images, sizes) =>
  state.versions.flatMap((version, index) => {
    const image = images[version.imageId]
    if (!image) return []
    return sizes.map((preset, sizeIndex) => {
      const platform = state.view?.adPlatform || preset.platform || 'Default'
      const size = preset.set === 'template' ? { ...preset, safe: carBox(preset, platform) } : preset
      const ref = findRef(state.refs, version.name, size.id)
      const box = layoutBox(image, size)
      const before = ref?.position ?? coverPosition(box, size)
      const moved = state.moved[version.id]?.[size.id]
      const content = state.content[`${version.id}:${size.id}`]
      return withPosition({
        content,
        key: `${version.id}:${size.id}`,
        versionId: version.id,
        order: index * sizes.length + sizeIndex,
        title: ref?.title ?? version.name,
        name: version.name,
        row: ref?.row,
        image,
        box,
        size,
        before,
        edited: Boolean(moved),
      }, moved ?? before)
    })
  })

// One card per feed row.
export const feedCards = (state, images, rows, presets) =>
  rows.map((row, order) => {
    const id = `${row.width}x${row.height}`
    const preset = presets.find((s) => s.id === id)
    // The red platform guide comes from the template itself, so only the car box is kept.
    const size = { id, label: id, width: row.width, height: row.height, safe: preset?.safe, platform: preset?.platform }
    size.safe = carBox(size, state.view?.adPlatform || row.data.ad_platform || size.platform || 'Default')
    const version = findImage(row.data.imgBackground, state.versions)
    const image = version && images[version.imageId]
    const card = {
      key: row.key,
      order,
      // The sheet's "Version Name"; a sheet without one falls back to the creative's name.
      title: row.data.name || row.set,
      name: row.data.imgBackground?.split('/').pop() ?? '',
      row: row.n,
      data: row.data,
      content: state.content[row.key],
      size,
      versionId: image ? version.id : undefined,
    }
    if (!image) return card

    const box = layoutBox(image, size)
    const before = parsePosition(row.data.focalPoint ?? '') ?? coverPosition(box, size)
    const moved = state.feedMoved[row.key]
    return withPosition({ ...card, image, box, before, edited: Boolean(moved) }, moved ?? before)
  })
