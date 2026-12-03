import { describe, expect, it } from 'vitest'
import { atOwnSize, onPlatform, platformKeys } from './platforms.js'

const card = (name, width, height) => ({ size: { width, height }, data: name === undefined ? undefined : { name } })

describe('platform selection', () => {
  it('shows a named row only under its own platform and sizes', () => {
    expect(onPlatform(card('See-1-Meta_X', 1440, 1440), platformKeys('Meta'))).toBe(true)
    expect(onPlatform(card('See-1-LinkedIn_X', 1440, 1440), platformKeys('Meta'))).toBe(false)
    expect(onPlatform(card('See-1-Meta_X', 1200, 628), platformKeys('Meta'))).toBe(false)
    expect(onPlatform(card('See-1-Meta_X', 1440, 1800), ['Meta:1440x1440'])).toBe(false)
  })

  it('goes by size when no platform is named', () => {
    expect(onPlatform(card(undefined, 1000, 1500), platformKeys('Pinterest'))).toBe(true)
    expect(onPlatform(card('Other', 1200, 1200), platformKeys('LinkedIn'))).toBe(true)
    expect(onPlatform(card(undefined, 1200, 1200), platformKeys('Meta'))).toBe(false)
  })
})

describe('own platform sizes', () => {
  const card = (name, width, height) => ({ data: { name }, size: { width, height } })

  it('is false only for a row named for one platform at another platform\'s size', () => {
    expect(atOwnSize(card('See-1-Meta_X', 1440, 1440))).toBe(true)
    expect(atOwnSize(card('See-1-LinkedIn_X', 1440, 1440))).toBe(false)
    expect(atOwnSize(card('See-1-X', 1440, 1440))).toBe(true)
    expect(atOwnSize(card('See-1-Meta_X', 300, 250))).toBe(true)
    expect(atOwnSize({ size: { width: 1440, height: 1440 } })).toBe(true)
  })
})
