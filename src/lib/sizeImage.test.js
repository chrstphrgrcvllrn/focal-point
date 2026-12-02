import { describe, expect, it } from 'vitest'
import { namesSize, slotsForSize } from './sizeImage.js'

const size = { width: 1440, height: 1800 }
const versions = [{ id: 'a', name: 'car_1440x1800.jpg' }, { id: 'b', name: 'other.jpg' }]

describe('image per size', () => {
  it('reads the size in a file name, not part of a longer number', () => {
    expect(namesSize('car 1440×1800.png', size)).toBe(true)
    expect(namesSize('car_11440x1800.png', size)).toBe(false)
    expect(namesSize('car_1440x18000.png', size)).toBe(false)
  })

  it('starts with a card for each file naming the size, or one empty card', () => {
    expect(slotsForSize(versions, size)).toEqual(['a'])
    expect(slotsForSize([...versions, { id: 'c', name: 'b_1440x1800.jpg' }], size)).toEqual(['a', 'c'])
    expect(slotsForSize([versions[1]], size)).toEqual([''])
  })

  it('keeps the chosen list, dropping removed images', () => {
    expect(slotsForSize(versions, size, ['b', 'a', ''])).toEqual(['b', 'a', ''])
    expect(slotsForSize(versions, size, ['b', 'removed'])).toEqual(['b'])
    expect(slotsForSize(versions, size, ['removed'])).toEqual(['a'])
    expect(slotsForSize(versions, size, 'b')).toEqual(['b'])
  })
})
