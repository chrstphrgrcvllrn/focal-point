// Margins are in px of each size.
// `platform` is the template's ad_platform. Safe-zone guides come from the template only; the app
// draws none of its own. `zone` is not shown: it is where a marked car is placed without `safe`.
// The sizes a feed uses (set 'template') also have `safe`: the dashed yellow car box. The list is the
// app's own, not read from a loaded template.
const margins = (top, right, bottom, left) => ({ top, right, bottom, left })

const META = 'Meta Stories & Reels'

// Named by platform and aspect ratio, as each platform lists them.
const template = (name, width, height, safe, zone, platform = 'Default') => ({
  id: `${width}x${height}`,
  set: 'template',
  label: `${name} · ${width}x${height}`,
  width,
  height,
  safe,
  zone,
  platform,
})

const social = (id, name, width, height, zone, platform = 'Default') => ({
  id,
  set: 'social',
  label: `${name} · ${width}x${height}`,
  width,
  height,
  zone,
  platform,
})

// Where a platform moves the template's text, the car box moves with it: it sits between the headline
// and the legal copy, measured from template renders. Other platforms and sizes keep `safe`.
const PLATFORM_BOXES = {
  '1440x2560': {
    default: margins(763, 85, 592, 85),
    pinterest: margins(763, 85, 592, 85), // 9:16 renders like Default
    'meta stories - old': margins(763, 85, 797, 85),
    'meta stories & reels': margins(763, 85, 1066, 85),
    tiktok: margins(763, 410, 1163, 162), // clear of the buttons at lower right
    'google ad': margins(704, 259, 1045, 66),
  },
  '1440x1440': { 'google ad': margins(380, 106, 640, 106) },
  '1440x1800': { 'google ad': margins(374, 98, 770, 98) },
}

export const carBox = (size, platform) => PLATFORM_BOXES[size.id]?.[platform.trim().toLowerCase()] ?? size.safe

export const SIZES = [
  // Car boxes measured from template renders, accurate to a few pixels. The 1:1 boxes end a
  // little above the "secondary baseline" of the template's car guide (81.9% down).
  template('Meta 1:1', 1440, 1440, margins(560, 106, 280, 106), undefined, META),
  template('Meta 4:5', 1440, 1800, margins(396, 98, 184, 98), undefined, META),
  template('Meta 9:16', 1440, 2560, margins(763, 85, 1066, 85), margins(358, 85, 896, 85), META),
  // Carousel cards: Meta asks for at least 1080 wide, against 1440 for a single image.
  social('1080x1080', 'Meta Carousel 1:1', 1080, 1080, undefined, META),
  social('1080x1350', 'Meta Carousel 4:5', 1080, 1350, undefined, META),
  template('LinkedIn 1.91:1', 1200, 628, margins(236, 76, 87, 76)),
  template('LinkedIn 1:1', 1200, 1200, margins(467, 87, 234, 88)),
  template('LinkedIn 4:5', 1200, 1600, margins(343, 80, 158, 82)),
  template('Pinterest 2:3', 1000, 1500, margins(605, 78, 278, 82)),
  // Margins match the template's guide image.
  social('tiktok', 'TikTok 9:16', 1080, 1920, margins(169, 124, 484, 121), 'TikTok'),
  // No ad_platform of their own in the template, so Default and no zone.
  social('youtube', 'YouTube 16:9', 1920, 1080),
  social('youtube-shorts', 'YouTube Shorts 9:16', 1080, 1920),
]

// For a list of sizes: in the order above, each under its platform and ratio. A feed's sizes are
// known only by their pixels, so they are looked up here.
const place = (id) => {
  const at = SIZES.findIndex((size) => size.id === id)
  return at < 0 ? SIZES.length : at
}
export const listedSizes = (sizes) =>
  [...sizes].sort((a, b) => place(a.id) - place(b.id))
    .map((size) => ({ ...size, label: SIZES[place(size.id)]?.label ?? size.label }))

// The same list under each platform: "LinkedIn 1:1 · 1200x1200" is LinkedIn's "1:1 · 1200x1200".
export function sizeGroups(sizes) {
  const groups = new Map()
  for (const size of listedSizes(sizes)) {
    const known = SIZES.some((preset) => preset.id === size.id)
    const platform = known ? size.label.split(' ')[0] : 'Other'
    if (!groups.has(platform)) groups.set(platform, [])
    groups.get(platform).push({ id: size.id, text: known ? size.label.slice(platform.length + 1) : size.label })
  }
  return [...groups].map(([platform, items]) => ({ platform, items }))
}
