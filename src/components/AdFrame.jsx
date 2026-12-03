import { useEffect, useMemo, useRef, useState } from 'react'
import { buildAd } from '../lib/template.js'
import { toCss } from '../lib/position.js'

// The template at its real pixel size, scaled down to the card. Built only when near the screen.
export default function AdFrame({ template, data, platform, imageUrl, guides, uploads, size, position, css }) {
  const holder = useRef(null)
  const frame = useRef(null)
  const [near, setNear] = useState(false)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const resize = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), {
      rootMargin: '600px',
    })
    resize.observe(holder.current)
    watch.observe(holder.current)
    return () => {
      resize.disconnect()
      watch.disconnect()
    }
  }, [])

  const html = useMemo(
    () => (near ? buildAd(template, { ...data, ad_platform: platform }, imageUrl, guides, uploads) : undefined),
    [near, template, data, platform, imageUrl, guides, uploads],
  )

  // Moving the image edits the live document, so the template isn't rebuilt on every step.
  const transform = position ? toCss(position).match(/transform: ([^;]+)/)[1] : ''
  const apply = () => {
    const page = frame.current?.contentDocument
    const image = page?.getElementById('imgBackground')
    if (image && transform) image.style.transform = transform
    if (!page?.body) return
    let style = page.getElementById('fp-gradient')
    if (!style) {
      style = page.createElement('style')
      style.id = 'fp-gradient'
      page.body.append(style)
    }
    style.textContent = css
  }
  useEffect(apply)

  return (
    <div ref={holder} className="ad">
      {html && (
        <iframe
          ref={frame}
          title={`${size.label} preview`}
          sandbox="allow-same-origin"
          tabIndex={-1}
          scrolling="no"
          srcDoc={html}
          onLoad={apply}
          style={{ width: size.width, height: size.height, transform: `scale(${width / size.width})` }}
        />
      )}
    </div>
  )
}
