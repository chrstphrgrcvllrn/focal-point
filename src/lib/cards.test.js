import { describe, expect, it } from 'vitest'
import { SIZES } from '../data/presets.js'
import { feedCards, sizeCards, withUploaded } from './cards.js'

const presets = SIZES.filter((size) => size.set === 'template')
const row = (ad_platform) => ({ key: ad_platform, n: 1, width: 1440, height: 2560, set: 'A', data: { ad_platform } })
const state = { versions: [], content: {}, view: {} }

describe('car box', () => {
  it('follows the row ad_platform', () => {
    const [old, reels] = feedCards(state, {}, [row('Meta Stories - OLD'), row('Meta Stories & Reels')], presets)
    expect(old.size.safe.bottom).toBe(797)
    expect(reels.size.safe.bottom).toBe(1066)
  })
})

it('names a feed card by its Version Name', () => {
  const named = { ...row('TikTok'), data: { name: 'See-1-test' } }
  const [card, unnamed] = feedCards(state, {}, [named, row('TikTok')], presets)
  expect(card.title).toBe('See-1-test')
  expect(unnamed.title).toBe('A')
})

it('shows each image on every size, or one card per size with one image per size', () => {
  const images = { 1: { width: 4000, height: 4000 }, 2: { width: 4000, height: 4000 } }
  const versions = [{ id: 'a', imageId: 1, name: 'car_1440x1800.jpg' }, { id: 'b', imageId: 2, name: 'other.jpg' }]
  const base = { versions, content: {}, moved: {}, refs: [], view: {} }
  expect(sizeCards(base, images, presets)).toHaveLength(2 * presets.length)

  const each = sizeCards({ ...base, view: { imageMode: 'each' }, sizeImages: { '1440x1440': ['b', 'a'] } }, images, presets)
  // 1440x1440 was added twice, so it has two cards.
  expect(each).toHaveLength(presets.length + 1)
  const shows = (id) => each.filter((card) => card.size.id === id).map((card) => card.versionId)
  expect(shows('1440x1440')).toEqual(['b', 'a'])
  expect(shows('1440x1800')).toEqual(['a'])
  expect(shows('1440x2560')).toEqual([undefined])
  expect(new Set(each.map((card) => card.key)).size).toBe(each.length)
})

it('keeps the uploaded values and position for Before', () => {
  const images = { 1: { width: 4000, height: 4000 } }
  const versions = [{ id: 'a', imageId: 1, name: 'car.jpg' }]
  const focalPoint = '#imgBackground { transform: translate(-1000px, -900px) rotate(0deg) scale(0.5); }'
  const loaded = { ...row('TikTok'), data: { imgBackground: 'car.jpg', focalPoint, css_version: '' } }
  const edited = { ...loaded, data: { ...loaded.data, css_version: '.a{}' } }
  const moved = { x: -1100, y: -900, r: 0, scale: 0.6 }
  const saved = { versions, content: {}, view: {}, feedMoved: { [loaded.key]: moved } }
  const [card, added] = withUploaded(
    feedCards(saved, images, [edited, { ...edited, key: 'added:1' }], presets), saved, images, [loaded], presets)

  expect(card.after).toEqual(moved)
  expect(card.data.css_version).toBe('.a{}')
  expect(card.uploaded.data.css_version).toBe('')
  expect(card.uploaded.before).toEqual({ x: -1000, y: -900, r: 0, scale: 0.5 })
  expect(added.uploaded).toBeUndefined()
})
