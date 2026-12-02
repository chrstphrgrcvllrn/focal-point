// How much the one source image falls short, in its own pixels, so a single
// extended file can serve every size. Rotation is not taken into account.
export function extensionFor(image, size, p) {
  const width = image.width * p.scale
  const height = image.height * p.scale
  const left = size.width / 2 + p.x + image.width / 2 - width / 2
  const top = size.height / 2 + p.y + image.height / 2 - height / 2
  // Under 1 stage px is rounding in the CSS, not a real gap.
  const px = (gap) => (gap < 1 ? 0 : Math.ceil(gap / p.scale))
  return {
    top: px(top),
    right: px(size.width - (left + width)),
    bottom: px(size.height - (top + height)),
    left: px(left),
  }
}

export const combine = (list) =>
  list.reduce(
    (most, e) => ({
      top: Math.max(most.top, e.top),
      right: Math.max(most.right, e.right),
      bottom: Math.max(most.bottom, e.bottom),
      left: Math.max(most.left, e.left),
    }),
    { top: 0, right: 0, bottom: 0, left: 0 },
  )

export const needsExtension = (e) => e.top + e.right + e.bottom + e.left > 0

export const describe = (e) =>
  Object.entries(e)
    .filter(([, value]) => value > 0)
    .map(([side, value]) => `${side} ${value}px`)
    .join(', ')

export const extendedSize = (image, e) => ({
  width: image.width + e.left + e.right,
  height: image.height + e.top + e.bottom,
})

export const prompt = (image, e) => {
  const { width, height } = extendedSize(image, e)
  return (
    `Outpaint this image to ${width}x${height}. Extend: ${describe(e)}. ` +
    'Keep the existing pixels, the car, perspective, lighting and reflections unchanged. ' +
    'Continue the background and ground naturally. Add no text, logos or extra vehicles.'
  )
}
