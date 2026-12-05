// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { buildAd } from './template.js'

const template = {
  urls: new Map([['images/bg.jpg', 'blob:bg']]),
  html: '<html><head></head><body><div id="container"><img id="imgBackground"><p id="copyHeading" class="copy">HTML heading</p><p id="copyLegal" class="copy">HTML legal</p></div></body></html>',
  config: {
    imgBackground: { type: 'image', value: 'images/bg.jpg' },
    copyLegal: { type: 'text', value: 'Default legal' },
    shadowLegal: { type: 'text', value: '0.3' },
    templateLayout: { type: 'array', value: [{ label: 'Ad Kit' }, { label: 'Brand Guidelines', selected: true }] },
    colorLegal: { type: 'array', value: [{ label: 'White', selected: true }, { label: 'Black' }] },
  },
}
const build = (data, imageUrl) => new DOMParser().parseFromString(buildAd(template, data, imageUrl, {}), 'text/html')

describe('buildAd with blank values', () => {
  it('takes the template default, else leaves index.html as it is', () => {
    const page = build({ copyHeading: '', copyLegal: '', shadowLegal: '', imgBackground: '' })
    expect(page.getElementById('copyHeading').textContent).toBe('HTML heading')
    expect(page.getElementById('copyLegal').textContent).toBe('Default legal')
    expect(page.getElementById('copyLegal').style.getPropertyValue('--shadow-alpha')).toBe('0.3')
    expect(page.getElementById('imgBackground').getAttribute('src')).toBe('blob:bg')
  })

  it('takes the option a list marks as selected', () => {
    const page = build({ templateLayout: '', colorLegal: '' })
    expect(page.getElementById('container').classList.contains('layout-brand-guidelines')).toBe(true)
    expect(page.getElementById('copyLegal').classList.contains('white')).toBe(true)
    expect(build({ templateLayout: 'Ad Kit' }).getElementById('container').classList.contains('layout-ad-kit')).toBe(true)
  })

  it('lets the row win', () => {
    const page = build({ copyLegal: 'Row legal', shadowLegal: '0', imgBackground: 'missing.jpg' })
    expect(page.getElementById('copyLegal').textContent).toBe('Row legal')
    expect(page.getElementById('copyLegal').classList.contains('shadow-legal')).toBe(false)
    expect(page.getElementById('imgBackground').hasAttribute('src')).toBe(false)
  })
})
