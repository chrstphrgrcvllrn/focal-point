// Margins are in px of each size.
// `platform` is the template's ad_platform. With a template loaded, its own safe-zone guide
// is shown. `zone` is the fallback shading without one, and where a marked car is placed.
// Template sizes also have `safe`: the dashed yellow car box.
const margins = (top, right, bottom, left) => ({ top, right, bottom, left })

const META = 'Meta Stories & Reels'

const template = (width, height, safe, zone, platform = 'Default') => ({
  id: `${width}x${height}`,
  set: 'template',
  label: `${width}x${height}`,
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

export const SIZES = [
  // Car boxes measured from template renders, accurate to a few pixels.
  template(1440, 1440, margins(560, 106, 162, 106), undefined, META),
  template(1440, 1800, margins(396, 98, 184, 98), undefined, META),
  template(1440, 2560, margins(763, 85, 1066, 85), margins(358, 85, 896, 85), META),
  template(1200, 628, margins(236, 43, 87, 76)),
  template(1200, 1200, margins(467, 87, 133, 88)),
  template(1200, 1600, margins(343, 80, 158, 82)),
  template(1000, 1500, margins(605, 78, 278, 82)),
  // Margins match the template's guide images. LinkedIn has no guide there or officially.
  social('meta-reels', 'Meta Stories & Reels', 1080, 1920, margins(269, 65, 672, 65), META),
  social('tiktok', 'TikTok', 1080, 1920, margins(169, 124, 484, 121), 'TikTok'),
  social('pinterest', 'Pinterest 2:3', 1000, 1500, margins(270, 195, 790, 65), 'Pinterest'),
  social('linkedin-landscape', 'LinkedIn 1.91:1', 1200, 627, margins(63, 120, 63, 120)),
  social('linkedin-square', 'LinkedIn 1:1', 1200, 1200, margins(120, 120, 120, 120)),
  social('linkedin-vertical', 'LinkedIn 4:5', 1080, 1350, margins(135, 108, 135, 108)),
]
