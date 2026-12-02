import { expect, it } from 'vitest'
import { previewOrder } from './previewSort.js'

const card = (row, width, name, title) => ({ row, name, title, size: { width, height: width, label: `${width}` } })
const cards = [card(1, 1440, 'b.jpg', 'See-2'), card(2, 1000, 'b.jpg', 'See-10'), card(3, 1200, 'a.jpg', 'See-2')]
const rows = (sortBy) => [...cards].sort(previewOrder(sortBy)).map((c) => c.row)

it('sorts by size, image or version name, then by size', () => {
  expect(rows('size')).toEqual([2, 3, 1])
  expect(rows('image')).toEqual([3, 2, 1])
  expect(rows('name')).toEqual([3, 1, 2])
})
