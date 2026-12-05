import { describe, expect, it } from 'vitest'
import { comboTabs, combineRows } from './combine.js'
import { readFeed } from './csv.js'
import { applyEdits } from './feed.js'
import { filledSheets, globalTab, inheritRows, inheritedCells, readGlobal } from './global.js'

const global = readGlobal({
  name: 'global.csv',
  text: 'Version Name,imgBackground,logoImage,focalPoint\nA,:hoxton/g.jpg,logo.png,#legal { top: 0; }\nB,b.jpg,,\n',
})
const template = () => {
  const parsed = readFeed([
    ['Version Name', 'Template', 'imgBackground', 'focalPoint'],
    ['A', '100x200', '', ''],
    ['A', '300x200', 'own.jpg', ''],
    ['C', '100x200', '', ''],
  ])
  return { ...parsed, global: globalTab(global, 'ad version', true) }
}

describe('global feed', () => {
  it('fills blank values by Version Name, the feed winning', () => {
    const parsed = template()
    const [blank, own, other] = inheritRows(parsed, parsed.rows)
    expect(blank.data.imgBackground).toBe(':hoxton/g.jpg')
    expect(blank.data.logoImage).toBe('logo.png') // a column the feed doesn't have
    expect(own.data.imgBackground).toBe('own.jpg')
    expect(other).toBe(parsed.rows[2])
  })

  it('marks the cells that show a global value', () => {
    const parsed = template()
    const cells = inheritedCells(parsed, parsed.table)
    expect(cells.get('1:2')).toBe(':hoxton/g.jpg')
    expect(cells.has('2:2')).toBe(false)
    expect(cells.has('3:2')).toBe(false)
  })

  it('writes none of it into the download until a value is changed', () => {
    const parsed = template()
    expect(applyEdits(parsed, {}).edits).toEqual([])
    const [{ key }] = parsed.rows
    const { table } = applyEdits(parsed, { [key]: { x: 1, y: 2, r: 0, scale: 1 } })
    expect(table[1][2]).toBe('')
    expect(table[1][3]).toContain('#legal { top: 0; }')
  })

  it('fills the other tabs before an option is picked', () => {
    const tabsGlobal = new Map([['brand', new Map([['black', new Map([['logoimage', { heading: 'logoImage', value: 'black.png' }]])]])]])
    const sheets = [{ name: 'brand', table: [['Version Name', 'Template'], ['black', '100x200']] }]
    const tabs = comboTabs(filledSheets(sheets, tabsGlobal), 'ad version')
    const [row] = combineRows(template().rows, tabs)
    expect(row.data.logoImage).toBe('black.png')
  })

  it('refuses a file with sizes', () => {
    expect(() => readGlobal({ text: 'Version Name,Template\nA,100x200\n' })).toThrow(/size column/)
  })
})
