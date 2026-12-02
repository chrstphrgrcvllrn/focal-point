import { describe, expect, it } from 'vitest'
import { SIZES } from '../data/presets.js'
import { feedCards } from './cards.js'

const presets = SIZES.filter((size) => size.set === 'template')
const row = (ad_platform) => ({ key: ad_platform, n: 1, width: 1440, height: 2560, set: 'A', data: { ad_platform } })
const state = { versions: [], content: {}, view: { adPlatform: '' } }

describe('car box', () => {
  it('follows the row ad_platform', () => {
    const [old, reels] = feedCards(state, {}, [row('Meta Stories - OLD'), row('Meta Stories & Reels')], presets)
    expect(old.size.safe.bottom).toBe(797)
    expect(reels.size.safe.bottom).toBe(1066)
  })

  it('lets the View choice override the row', () => {
    const [card] = feedCards({ ...state, view: { adPlatform: 'Meta Stories - OLD' } }, {}, [row('TikTok')], presets)
    expect(card.size.safe.bottom).toBe(797)
  })
})

it('names a feed card by its Version Name', () => {
  const named = { ...row('TikTok'), data: { name: 'See-1-test' } }
  const [card, unnamed] = feedCards(state, {}, [named, row('TikTok')], presets)
  expect(card.title).toBe('See-1-test')
  expect(unnamed.title).toBe('A')
})
