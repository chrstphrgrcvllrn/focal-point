// The sizes each platform uses, as [ratio, size].
export const PLATFORMS = {
  Meta: [['1:1', '1440x1440'], ['4:5', '1440x1800'], ['9:16', '1440x2560'], ['Carousel 1:1', '1080x1080'], ['Carousel 4:5', '1080x1350']],
  LinkedIn: [['1.91:1', '1200x628'], ['1:1', '1200x1200'], ['4:5', '1200x1600']],
  Pinterest: [['2:3', '1000x1500']],
}

export const platformKeys = (platform) => PLATFORMS[platform].map(([, size]) => `${platform}:${size}`)

// Read from the name, e.g. "See-1-LinkedIn_Defender_…". Other names belong to no platform.
export function platformOf(name = '') {
  const found = /(?:^|[-_ ])(meta|linkedin|pinterest)(?=[-_ ]|$)/i.exec(name)
  return found && Object.keys(PLATFORMS).find((p) => p.toLowerCase() === found[1].toLowerCase())
}

// Whether a preview is one of the ticked "Platform:size" keys. A feed row named for a platform
// counts only for that one; anything else goes by its size alone.
export function onPlatform(card, keys) {
  const size = `${card.size.width}x${card.size.height}`
  const own = card.data && (platformOf(card.data.name) || platformOf(card.data.naming_adVersion))
  return keys.some((key) => {
    const [platform, wanted] = key.split(':')
    return wanted === size && (!own || own === platform)
  })
}

// Whether a feed row sits at one of its own platform's sizes. A row named for no platform, or a
// size no platform lists, counts as its own; so does anything without a feed.
export function atOwnSize(card) {
  const own = card.data && (platformOf(card.data.name) || platformOf(card.data.naming_adVersion))
  if (!own) return true
  const size = `${card.size.width}x${card.size.height}`
  const listed = Object.keys(PLATFORMS).find((p) => PLATFORMS[p].some(([, wanted]) => wanted === size))
  return !listed || listed === own
}
