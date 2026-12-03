import { carBox } from '../data/presets.js'
import { extensionFor } from './extension.js'
import { coverPosition, findRef, layoutBox, parsePosition } from './position.js'
import { slotsForSize } from './sizeImage.js'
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

// One added image (or none) on one preset size.
function sizeCard(state, images, preset, version, order, slot) {
  const platform = preset.platform || 'Default'
  const size = preset.set === 'template' ? { ...preset, safe: carBox(preset, platform) } : preset
  const image = version && images[version.imageId]
  const key = version ? `${version.id}:${size.id}` : `size:${size.id}:${slot}`
  const card = { key, order, title: '', name: '', content: state.content[key], size }
  if (!image) return card

  const ref = findRef(state.refs, version.name, size.id)
  const box = layoutBox(image, size)
  const before = ref?.position ?? coverPosition(box, size)
  const moved = state.moved[version.id]?.[size.id]
  return withPosition({
    ...card,
    versionId: version.id,
    title: ref?.title ?? version.name,
    name: version.name,
    row: ref?.row,
    image,
    box,
    before,
    edited: Boolean(moved),
  }, moved ?? before)
}

// The cards without a feed: every added image on every size, or with "one image per size" a card
// for each image chosen for a size.
export function sizeCards(state, images, sizes) {
  const versions = state.versions.filter((version) => images[version.imageId])
  if (state.view?.imageMode === 'each') {
    if (!versions.length) return []
    return sizes.flatMap((preset, index) => {
      const slots = slotsForSize(versions, preset, state.sizeImages?.[preset.id])
      return slots.map((id, slot) => ({
        ...sizeCard(state, images, preset, versions.find((version) => version.id === id), index * 1000 + slot, slot),
        slot,
        slots,
      }))
    })
  }
  return versions.flatMap((version, index) =>
    sizes.map((preset, sizeIndex) => sizeCard(state, images, preset, version, index * sizes.length + sizeIndex)))
}

// One card per feed row.
export const feedCards = (state, images, rows, presets) =>
  rows.map((row, order) => {
    const id = `${row.width}x${row.height}`
    const preset = presets.find((s) => s.id === id)
    // The red platform guide comes from the template itself, so only the car box is kept.
    const size = { id, label: id, width: row.width, height: row.height, safe: preset?.safe, platform: preset?.platform }
    size.safe = carBox(size, row.data.ad_platform || size.platform || 'Default')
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

// Each card with `uploaded`: the same banner as the file has it, for Before. `rows` are the
// unedited rows. A row added since the upload has none.
export function withUploaded(cards, state, images, rows, presets) {
  const asLoaded = feedCards({ ...state, content: {}, feedMoved: {} }, images, rows, presets)
  const byKey = new Map(asLoaded.map((card) => [card.key, card]))
  return cards.map((card) => ({ ...card, uploaded: byKey.get(card.key) }))
}
