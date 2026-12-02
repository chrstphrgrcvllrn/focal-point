// @vitest-environment jsdom
import { strToU8, unzipSync, strFromU8, zipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { readFeed } from './csv.js'
import { pickFeedSheet } from './feed.js'
import { readWorkbook, writeCells } from './xlsx.js'

const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const inline = (ref, text) => `<c r="${ref}" t="inlineStr" s="5"><is><t>${text}</t></is></c>`

const workbook = zipSync(
  Object.fromEntries(
    Object.entries({
      'xl/workbook.xml': `<workbook ${NS} xmlns:r="${R}"><sheets><sheet name="brand" r:id="a"/><sheet name="ad version" r:id="b"/></sheets></workbook>`,
      'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="a" Target="worksheets/sheet1.xml"/><Relationship Id="b" Target="worksheets/sheet2.xml"/></Relationships>',
      'xl/sharedStrings.xml': `<sst ${NS}><si><t>Template</t></si><si><r><t>focal</t></r><r><t>Point</t></r></si></sst>`,
      'xl/worksheets/sheet1.xml': `<worksheet ${NS}><sheetData><row r="1">${inline('A1', 'Template')}</row><row r="2">${inline('A2', '1x1')}</row></sheetData></worksheet>`,
      'xl/worksheets/sheet2.xml': `<worksheet ${NS}><sheetData><row r="2"><c r="A2" t="s"><v>0</v></c><c r="C2" t="s"><v>1</v></c></row><row r="3">${inline('A3', '1440x1440')}</row></sheetData></worksheet>`,
    }).map(([path, text]) => [path, strToU8(text)]),
  ),
)

describe('xlsx', () => {
  it('reads the ad version sheet with Excel row numbers', () => {
    const sheet = pickFeedSheet(readWorkbook(workbook))
    expect(sheet.name).toBe('ad version')
    const feed = readFeed(sheet.table)
    expect(feed.rows[0].n).toBe(3)
    expect(feed.focalColumn).toBe(2)
  })

  it('adds a missing cell in column order and leaves other files alone', () => {
    const out = writeCells(workbook, 'xl/worksheets/sheet2.xml', [{ row: 2, column: 2, value: 'a < b & "c"' }])
    expect(readWorkbook(out)[1].table[2]).toEqual(['1440x1440', '', 'a < b & "c"'])
    const before = unzipSync(workbook)
    const after = unzipSync(out)
    expect(strFromU8(after['xl/worksheets/sheet1.xml'])).toBe(strFromU8(before['xl/worksheets/sheet1.xml']))
  })
})
