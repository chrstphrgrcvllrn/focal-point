import { describe, expect, it } from 'vitest'
import { editedElements, editRows, feedFields, setCell, reportingLabel } from './content.js'
import { applyEdits, parseFeed } from './feed.js'
import { EMPTY, newLayer } from './gradient.js'

const feed = parseFeed({
  name: 'f.csv',
  text: 'Version Name,Template,headline,css_version,focalPoint\nA,1440x1440,Old,,\nB,1200x628,Keep,,',
})
const [first, second] = feed.rows

describe('banner content', () => {
  it('changes only the edited row, under the column and template names', () => {
    const [a, b] = editRows(feed, { [first.key]: { 2: 'New' } })
    expect([a.data.headline, a.data.copyHeading]).toEqual(['New', 'New'])
    expect(b.data.copyHeading).toBe(second.data.copyHeading)
  })

  it('stores a typed cell, drops it when put back, and follows a new size', () => {
    const typed = setCell({}, feed, first.key, 1, '1080x1920')
    expect(editRows(feed, typed)[0]).toMatchObject({ key: first.key, width: 1080, height: 1920 })
    expect(setCell(typed, feed, first.key, 1, '1440x1440')).toEqual({})
  })

  it('offers content columns but not the ones that identify the row', () => {
    const labels = feedFields(feed, first, undefined, {}).map((f) => f.label)
    expect(labels).toEqual(['headline', 'css_version'])
  })

  it('writes edits to the sheet, one value per cell, keeping the gradient', () => {
    const shade = { ...EMPTY, before: newLayer() }
    const { table, edits } = applyEdits(feed, {}, { [first.key]: shade }, { [first.key]: { 2: 'New', 3: '.a{}' } })
    expect(table[1][2]).toBe('New')
    expect(table[1][3]).toMatch(/^\.a\{\} \/\* gradient:start/)
    expect(edits).toHaveLength(2)
    expect(table[2][2]).toBe('Keep')
  })
})

describe('editedElements', () => {
  const headings = ['Size', ' copyHeading ', 'focalPoint']

  it('says the moved position goes to focalPoint, and names each edited column', () => {
    const card = { edited: true, data: {}, content: { 1: 'New', 2: 'typed', 4: '' } }
    expect(editedElements(card, headings, 2, 'css')).toEqual([
      { name: 'Image position (focalPoint)', value: 'css' },
      { id: '1', name: 'copyHeading', value: 'New' },
      { id: '4', name: 'Column 5', value: '' },
    ])
  })

  it('treats a typed focalPoint as the position', () => {
    expect(editedElements({ data: {}, content: { 2: 'typed' } }, headings, 2))
      .toEqual([{ id: '2', name: 'Image position (focalPoint)', value: 'typed' }])
  })

  it('says when the sheet has no focalPoint column', () => {
    expect(editedElements({ edited: true, data: {} }, headings)[0].name)
      .toBe('Image position (no focalPoint column, not in the download)')
  })

  it('uses field names without a feed, and is empty when nothing changed', () => {
    expect(editedElements({ edited: true, content: { copyLegal: 'x' } }, undefined, undefined, 'css')).toEqual([
      { name: 'Image position (imgBackground CSS)', value: 'css' },
      { id: 'copyLegal', name: 'copyLegal', value: 'x' },
    ])
    expect(editedElements({ content: {} })).toEqual([])
  })
})

describe('reporting label', () => {
  const config = {
    reportingLabel: '{naming_code}_{naming_cta}_{naming_length}-{width}x{height}',
    naming_code: { value: '{campaignCode}' },
    naming_cta: { value: '{LM/SU}' },
    naming_length: { value: 'NU' },
  }

  it('fills the row cells, else the template default', () => {
    expect(reportingLabel(config, { naming_code: 'GMC1086', naming_cta: '' }, { width: 1200, height: 628 }))
      .toBe('GMC1086_{LM/SU}_NU-1200x628')
    expect(reportingLabel({}, {}, { width: 1, height: 1 })).toBe('')
  })
})
