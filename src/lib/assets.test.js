import { describe, expect, it } from 'vitest'
import { cellPicture, missingAssets } from './assets.js'

const template = {
  config: { logoImage: { type: 'image' }, imgBackground: { type: 'image' } },
  urls: new Map([['images/defender_logo.png', 'blob:template']]),
}
const uploads = [{ name: 'white-logo.svg', url: 'blob:upload' }]

describe('assets', () => {
  it('pictures an image cell that is matched, and nothing else', () => {
    expect(cellPicture(['logoImage'], 'x/white-logo.svg', uploads, template)).toBe('blob:upload')
    expect(cellPicture(['logoImage'], 'images/defender_logo.png', uploads, template)).toBe('blob:template')
    expect(cellPicture(['imgBackground'], 'images/defender_logo.png', uploads, template)).toBeUndefined()
    expect(cellPicture(['imgCar'], 'white-logo.svg', uploads, null)).toBe('blob:upload')
    expect(cellPicture(['copyHeading'], 'white-logo.svg', uploads, template)).toBeUndefined()
    expect(cellPicture(['logoImage'], 'noimage.png', uploads, template)).toBeUndefined()
  })

  it('lists each missing file once, leaving out backgrounds, noimage and what is there', () => {
    const rows = [
      { logoImage: 'a/new.png', imgBackground: 'bg.jpg' },
      { logoImage: 'b/new.png' },
      { logoImage: 'noimage.png' },
      { logoImage: ':hoxton/1/white-logo.svg' },
      { logoImage: 'images/defender_logo.png' },
    ]
    expect(missingAssets(rows, uploads, template)).toEqual(['new.png'])
    expect(missingAssets(rows, uploads, null)).toEqual([])
  })
})
