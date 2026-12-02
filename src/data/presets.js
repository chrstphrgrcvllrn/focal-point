// Margins are in px of each size.
// `platform` is the template's ad_platform. Safe-zone guides come from the template only; the app
// draws none of its own. `zone` is not shown: it is where a marked car is placed without `safe`.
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
