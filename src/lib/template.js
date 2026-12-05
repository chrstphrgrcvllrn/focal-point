// Renders the Hoxton template without running its scripts. Everything comes from
// the chosen folder as blob URLs, and the CSP below blocks any network request.
const CSP = "default-src 'none'; img-src blob: data:; font-src blob: data:; style-src 'unsafe-inline'"
const ASSET = /\.(png|jpe?g|gif|svg|webp|woff2?|otf|ttf)$/i
const TEXT = /(^|\/)(index\.html|hoxton\.json)$|\.css$/i
const TYPES = { svg: 'image/svg+xml', woff: 'font/woff', woff2: 'font/woff2', otf: 'font/otf', ttf: 'font/ttf' }

// Folder upload -> the files worth keeping, with paths relative to index.html.
export function pickTemplateFiles(list) {
  const files = list.map((file) => ({ path: file.webkitRelativePath || file.name, file }))
  const index = files
    .filter((f) => /(^|\/)index\.html$/i.test(f.path))
    .sort((a, b) => a.path.split('/').length - b.path.split('/').length)[0]
  if (!index) throw new Error('No index.html in that template.')
  const root = index.path.slice(0, -'index.html'.length)
  const kept = files
    .filter((f) => f.path.startsWith(root))
    .map((f) => [f.path.slice(root.length), f.file])
    .filter(([path]) => !path.startsWith('.') && (ASSET.test(path) || TEXT.test(path)))
  return { name: root.replace(/\/$/, '') || 'index.html', files: kept }
}

export function resolvePath(base, ref) {
  if (/^([a-z]+:|\/\/|#)/i.test(ref)) return null
  const out = []
  for (const part of (base + ref.split(/[?#]/)[0]).split('/')) {
    if (part === '..') out.pop()
    else if (part && part !== '.') out.push(part)
  }
  return decodeURIComponent(out.join('/'))
}

export async function prepareTemplate({ name, files }) {
  const map = new Map(files)
  const urls = new Map()
  for (const [path, file] of map) {
    if (!ASSET.test(path)) continue
    const type = TYPES[path.split('.').pop().toLowerCase()]
    urls.set(path, URL.createObjectURL(type ? new Blob([file], { type }) : file))
  }
  const rewrite = (css, base) =>
    css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (whole, _, ref) => {
      const url = urls.get(resolvePath(base, ref))
      return url ? `url("${url}")` : whole
    })

  const doc = new DOMParser().parseFromString(await map.get('index.html').text(), 'text/html')
  doc.querySelectorAll('script, base, iframe, object, embed, meta[http-equiv="refresh"]').forEach((e) => e.remove())
  for (const style of doc.querySelectorAll('style')) style.textContent = rewrite(style.textContent, '')
  for (const link of doc.querySelectorAll('link[rel="stylesheet"]')) {
    const path = resolvePath('', link.getAttribute('href') ?? '')
    if (!path || !map.has(path)) continue
    const style = doc.createElement('style')
    style.textContent = rewrite(await map.get(path).text(), path.slice(0, path.lastIndexOf('/') + 1))
    link.replaceWith(style)
  }
  for (const img of doc.querySelectorAll('img[src]')) {
    const url = urls.get(resolvePath('', img.getAttribute('src')))
    if (url) img.setAttribute('src', url)
  }
  const meta = doc.createElement('meta')
  meta.httpEquiv = 'Content-Security-Policy'
  meta.content = CSP
  doc.head.prepend(meta)

  const config = map.has('hoxton.json') ? JSON.parse(await map.get('hoxton.json').text()) : {}
  return { name, urls, config, html: doc.documentElement.outerHTML }
}

export const fileKey = (value) =>
  String(value ?? '').split(/[\\/]/).pop().trim().toLowerCase().replace(/\s+/g, '-')

// The added image a feed value points to, e.g. ":hoxton/<id>/name_combined.jpg" or just "name".
export function findImage(value, versions) {
  if (!value) return undefined
  const key = fileKey(value)
  const stem = key.replace(/\.(jpe?g|png|webp)$/, '')
  const names = versions.map((v) => [fileKey(v.name).replace(/\.[a-z]+$/, ''), v])
  return (
    versions.find((v) => fileKey(v.name) === key) ??
    ['', '_combined', '_final'].map((end) => names.find(([n]) => n === stem + end)?.[1]).find(Boolean)
  )
}

// The template's own copy of an image value, by path or else file name.
export const templateImage = (template, value) =>
  template.urls.get(resolvePath('', value)) ?? [...template.urls].find(([path]) => fileKey(path) === fileKey(value))?.[1]

// Feed copy may hold line breaks and simple tags; drop everything else.
function cleanCopy(value) {
  const holder = new DOMParser().parseFromString(value.replace(/\r?\n/g, '<br>'), 'text/html').body
  holder.querySelectorAll('*').forEach((element) => {
    if (!/^(BR|B|I|EM|STRONG|SUP|SUB|SPAN|U)$/.test(element.tagName)) element.replaceWith(...element.childNodes)
    else [...element.attributes].forEach((a) => element.removeAttribute(a.name))
  })
  return holder.innerHTML
}

function platformClass(config, label = 'Default') {
  const hit = (config.ad_platform?.value ?? []).find((o) => o.label === label && o.value)
  const slug = label.toLowerCase().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return `platform-${hit ? hit.value : slug || 'default'}`
}

// One feed row in the template. Mirrors the template's creative.js and setDynamicContent.js.
export function buildAd(template, data, imageUrl, guides, uploads = []) {
  const { config } = template
  // A value the feed leaves blank takes the template's own default, as in Hoxton.
  // A list's default is the option marked `selected`, given by its label as the feed writes it.
  const read = (name) => {
    const fallback = config[name]?.value
    if (data[name]) return data[name]
    if (Array.isArray(fallback)) return fallback.find((o) => o.selected)?.label ?? ''
    return typeof fallback === 'string' ? fallback : ''
  }
  const doc = new DOMParser().parseFromString(`<!doctype html>${template.html}`, 'text/html')
  const container = doc.getElementById('container') ?? doc.body
  container.style.display = 'block'
  container.classList.add(
    platformClass(config, data.ad_platform || undefined),
    /guidelines/i.test(read('templateLayout')) ? 'layout-brand-guidelines' : 'layout-ad-kit',
    read('textFont') || 'Latin',
  )
  // The row's Show or Hide (from its guide option) wins; a blank one follows the toolbar button.
  for (const [name, field] of [['safe', 'safeZoneGuide'], ['car', 'carPositionalGuide'], ['grid', 'gridGuide'], ['spacer', 'spacerGuide']]) {
    const own = String(data[field] ?? '').trim().toLowerCase()
    container.classList.toggle(`show-${name}`, own === 'show' || (own !== 'hide' && Boolean(guides[name])))
  }

  for (const img of doc.querySelectorAll('img[id]')) {
    const fallback = config[img.id]?.type === 'image' ? config[img.id].value : ''
    const value = data[img.id] || fallback
    // A background the row names but that isn't added stays empty, rather than showing the default.
    const url =
      img.id === 'imgBackground'
        ? imageUrl ?? (data.imgBackground ? undefined : templateImage(template, fallback))
        : findImage(value, uploads)?.url ?? templateImage(template, value)
    if (url) img.setAttribute('src', url)
    else if (img.id === 'imgBackground') img.removeAttribute('src')
    if (img.id.startsWith('imgSticker') && (!url || /noimage/i.test(value))) img.style.display = 'none'
  }
  for (const element of doc.querySelectorAll('.copy[id]')) {
    // Blank with no default leaves what index.html itself says.
    const copy = read(element.id)
    if (copy) element.innerHTML = cleanCopy(copy)
  }
  for (const [id, colorField, shadowField, className] of [
    ['copyHeading', 'colorHeading', 'shadowHeading', 'shadow-heading'],
    ['offerTextHeadline', 'colorOfferHeadline', 'shadowOfferHeadline', 'shadow-offer-headline'],
    ['offerText01', 'colorOffer01', 'shadowOffer01', 'shadow-offer01'],
    ['offerText02', 'colorOffer02', 'shadowOffer02', 'shadow-offer02'],
    ['offerTextTerms', 'colorOfferTerms', 'shadowOfferTerms', 'shadow-offer-terms'],
    ['copyLegal', 'colorLegal', 'shadowLegal', 'shadow-legal'],
  ]) {
    const color = read(colorField)
    const shadow = read(shadowField)
    const element = doc.getElementById(id)
    if (!element) continue
    if (/^(black|white)$/i.test(color ?? '')) element.classList.add(color.toLowerCase())
    if (parseFloat(shadow) > 0) {
      element.style.setProperty('--shadow-alpha', parseFloat(shadow))
      element.classList.add(className)
    }
  }
  if (/full bleed/i.test(read('layoutOption'))) {
    for (const id of ['logoWrapper', 'headingContainer', 'legalContainer', 'carContainer', 'stickerContainer']) {
      doc.getElementById(id)?.style.setProperty('display', 'none')
    }
  }
  const css = [
    ...Object.values(config).filter((f) => f?.type === 'css').map((f) => f.value),
    data.css_brand,
    data.css_version,
    data.css_guide,
  ]
  const style = doc.createElement('style')
  style.textContent = css.filter(Boolean).join('\n')
  doc.head.append(style)

  // focalPoint may also move other layers; the background is applied live by the frame.
  for (const [, id, transform] of (data.focalPoint ?? '').matchAll(/#([\w-]+)\s*\{[^}]*?transform\s*:\s*([^;}\n]+)/g)) {
    const element = doc.getElementById(id)
    if (element) element.style.transform = transform.trim()
  }
  return `<!doctype html>${doc.documentElement.outerHTML}`
}
