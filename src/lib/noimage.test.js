import { describe, expect, it } from 'vitest'
import { parseFeed } from './feed.js'
import { imageElements, isNoImage, needsNoImage, platformOf, setNoImage, unusedRows, usesNoImage } from './noimage.js'

const feed = parseFeed({
  name: 'f.csv',
  text: [
    'Version Name,Template,imgBackground,imgCar',
    'See-1-LinkedIn_X,1200x628,car.jpg,',
    'See-1-LinkedIn_X,1440x1440,,',
    'See-1-Meta_X,1440x1440,car.jpg,',
    'See-1-Meta_X,1200x628,car.jpg,',
    'See-1-Pinterest_X,1000x1500,car.jpg,',
    'See-1-Pinterest_X,1200x1200,:hoxton/abc/noimage.png,',
    'Metallic_X,1200x628,car.jpg,',
  ].join('\n'),
})

describe('noimage', () => {
  it('reads the platform from the name', () => {
    expect(platformOf('Do-1-LinkedIn_Defender')).toBe('LinkedIn')
    expect(platformOf('Meta_Defender')).toBe('Meta')
    expect(platformOf('Metallic_X')).toBeFalsy()
    expect(isNoImage(':hoxton/abc/noImage.png')).toBe(true)
    expect(isNoImage('car.jpg')).toBe(false)
  })

  it('lists the image columns', () => {
    expect(imageElements(feed)).toEqual([{ name: 'imgBackground', column: 2 }, { name: 'imgCar', column: 3 }])
  })

  it('finds the sizes a platform does not use, and which elements are still to set', () => {
    const rows = unusedRows(feed, {})
    expect(rows.map((r) => r.key)).toEqual([1, 3, 5].map((i) => feed.rows[i].key))
    const last = rows.at(-1).data
    expect(usesNoImage(last, ['imgBackground'])).toBe(true)
    expect(needsNoImage(last, ['imgBackground'])).toBe(false)
    expect(needsNoImage(last, ['imgBackground', 'imgCar'])).toBe(true)
  })

  it('writes the given path into the chosen columns, keeping other edits', () => {
    const before = { [feed.rows[1].key]: { 0: 'See-9-LinkedIn_X' } }
    const path = ':hoxton/abc/noimage.png'
    const after = setNoImage(feed, before, [feed.rows[1], feed.rows[3]], [2, 3], path)
    expect(after[feed.rows[1].key]).toEqual({ 0: 'See-9-LinkedIn_X', 2: path, 3: path })
    expect(after[feed.rows[3].key]).toEqual({ 2: path, 3: path })
  })
})
