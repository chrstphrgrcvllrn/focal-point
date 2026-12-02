import { strToU8, zipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { pickTemplateFiles } from './template.js'
import { unzipTemplate } from './templateZip.js'

const pick = (files) => pickTemplateFiles(unzipTemplate(zipSync(files), 'My template.zip'))
const text = strToU8('x')

describe('zipped template', () => {
  it('reads files at the top of the zip, named after the zip', () => {
    const { name, files } = pick({ 'index.html': text, 'styles/a.css': text, 'notes.txt': text })
    expect(name).toBe('My template')
    expect(files.map(([path]) => path).sort()).toEqual(['index.html', 'styles/a.css'])
  })

  it('finds a template inside a folder, ignoring macOS extras', () => {
    const { name, files } = pick({
      'T/index.html': text, 'T/images/a.png': text, 'T/.DS_Store': text, '__MACOSX/T/._index.html': text,
    })
    expect(name).toBe('T')
    expect(files.map(([path]) => path).sort()).toEqual(['images/a.png', 'index.html'])
  })

  it('says when it is not a zip or has no index.html', () => {
    expect(() => unzipTemplate(text, 'a.zip')).toThrow('Could not open a.zip')
    expect(() => pick({ 'a.css': text })).toThrow('No index.html')
  })
})
