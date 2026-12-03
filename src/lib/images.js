// `anySize` lets through what has no pixel size of its own, such as an SVG logo.
export async function readImage(file, anySize) {
  if (anySize && file.type === 'image/svg+xml') return { width: 0, height: 0 }
  const bitmap = await createImageBitmap(file)
  const { width, height } = bitmap
  bitmap.close()
  return { width, height }
}

// The source image on a larger transparent canvas: the empty border is what to generate.
export async function downloadPadded(image, e) {
  const canvas = document.createElement('canvas')
  canvas.width = image.width + e.left + e.right
  canvas.height = image.height + e.top + e.bottom
  const bitmap = await createImageBitmap(image.blob)
  canvas.getContext('2d').drawImage(bitmap, e.left, e.top)
  bitmap.close()
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('The padded image is too large for this browser.')
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${image.name.replace(/\.[^.]+$/, '')}_to-extend_${canvas.width}x${canvas.height}.png`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
