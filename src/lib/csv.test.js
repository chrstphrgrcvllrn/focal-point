import { describe, expect, it } from 'vitest'
import { parseCsv, readFeed, toCsv } from './csv.js'

const feedText = [
  '"Title",""',
  'Version Name,Template,naming_adVersion,copyLegal,focalPoint,imgBackground',
  'A,1440x1440,Car,"Line, one\nline ""two""",,x.jpg',
  'A,1200x628,Car,,,x.jpg',
].join('\r\n')

describe('feed', () => {
  it('finds the header below a title line and numbers rows like the sheet', () => {
    const feed = readFeed(parseCsv(feedText))
    expect(feed.rows.map((r) => [r.n, r.width, r.height, r.set])).toEqual([
      [3, 1440, 1440, 'Car'],
      [4, 1200, 628, 'Car'],
    ])
    expect(feed.rows[0].data.copyLegal).toBe('Line, one\nline "two"')
    expect(feed.focalColumn).toBe(4)
  })

  it('writes cells back unchanged', () => {
    expect(parseCsv(toCsv(parseCsv(feedText)))).toEqual(parseCsv(feedText))
  })

  it('rejects a file without a size column', () => {
    expect(() => readFeed(parseCsv('a,b\n1,2'))).toThrow('header row')
  })
})

describe('matrix sheet', () => {
  it('carries a creative image to its rows on other platforms', () => {
    const { rows } = readFeed(parseCsv(
      'width x height,naming_adVersion,IMAGE LINK\n1440x1440,Meta_Car_1,CAR_WPP\n1200x628,LinkedIn_Car_1,\n1000x1500,Pinterest_Car_2,',
    ))
    expect(rows.map((r) => r.data.imgBackground)).toEqual(['CAR_WPP', 'CAR_WPP', ''])
  })
})
