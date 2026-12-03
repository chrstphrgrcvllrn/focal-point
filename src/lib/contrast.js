// WCAG contrast between a text colour and the pixels behind it.
const channel = (v) => (v <= 10.31 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4)
export const luminance = (r, g, b) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
export const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)

// Text counts as hard to read when a quarter of what is behind it falls short of its minimum.
export const WEAK_SHARE = 0.25

// What can be checked: the template element, the feed column its shadow goes in, and the WCAG
// minimum (3:1 for large text, 4.5:1 for small).
export const CHECKS = {
  headline: { title: 'Check headlines', noun: 'headline', element: 'copyHeading', field: 'shadowHeading', min: 3 },
  legal: { title: 'Check legal', noun: 'legal text', element: 'copyLegal', field: 'shadowLegal', min: 4.5 },
}

// `pixels` is RGBA data, `colour` [r, g, b]. `share` is the part under `min`, `typical` the median.
export function readContrast(pixels, colour, min) {
  const text = luminance(...colour)
  const ratios = []
  for (let i = 0; i < pixels.length; i += 4) ratios.push(ratio(text, luminance(pixels[i], pixels[i + 1], pixels[i + 2])))
  ratios.sort((a, b) => a - b)
  const under = ratios.filter((r) => r < min).length
  return { share: ratios.length ? under / ratios.length : 0, typical: ratios[ratios.length >> 1] ?? 21 }
}
