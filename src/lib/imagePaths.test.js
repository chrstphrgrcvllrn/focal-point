import { expect, test } from 'vitest'
import { matchPaths } from './imagePaths.js'

const designs = ['DO-4_outlines.jpg', 'DO-5_outlines.jpg', 'DO-05_Octa_outlines.jpg', 'DO-05_Trophy_outlines.jpg']
  .map((name) => ({ id: name, name }))
const path = (design) => `:hoxton/abc/x_081_${design}_j2_wpp_combined.jpg`

test('each path goes to its own design, whatever the order', () => {
  const text = ['do_5_trophy', 'do_5_octa', 'do_5', 'do_4'].map(path).join('\n')
  expect(matchPaths(text, designs)).toEqual({
    'DO-4_outlines.jpg': path('do_4'),
    'DO-5_outlines.jpg': path('do_5'),
    'DO-05_Octa_outlines.jpg': path('do_5_octa'),
    'DO-05_Trophy_outlines.jpg': path('do_5_trophy'),
  })
})

test('a path that names no design is left out', () => {
  expect(matchPaths(':hoxton/abc/noimage.png', designs)).toEqual({})
})
