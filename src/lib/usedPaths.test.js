import { describe, expect, it } from 'vitest'
import { usedPaths } from './usedPaths.js'

describe('usedPaths', () => {
  it('lists each path an added picture answers to, once', () => {
    const items = [{ id: 'a', name: 'car.jpg' }, { id: 'b', name: 'unused.jpg' }]
    const rows = [
      { imgBackground: ':hoxton/1/car.jpg', copyLegal: 'car.jpg' },
      { imgBackground: ':hoxton/1/car.jpg' },
      { imgBackground: ':hoxton/2/car.jpg', logoImage: '' },
    ]
    expect(usedPaths(rows, items)).toEqual(new Map([['a', [':hoxton/1/car.jpg', ':hoxton/2/car.jpg']]]))
  })
})
