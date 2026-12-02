import { useEffect, useRef } from 'react'
import { LAYERS, layerStyle } from '../lib/gradient.js'
import { clampScale, marginBox } from '../lib/position.js'

// One size with its overlays. Pass onChange to make it movable.
export default function Stage({ size, position, step, onChange, shade, children }) {
  const ref = useRef(null)
  const drag = useRef(null)
  const latest = useRef({})

  useEffect(() => {
    latest.current = { position, onChange }
  })

  // Plain scrolling still scrolls the page. Pinch arrives as ctrl + wheel.
  useEffect(() => {
    const element = ref.current
    const onWheel = (event) => {
      const { position: p, onChange: change } = latest.current
      if (!change || (!event.ctrlKey && !event.metaKey)) return
      event.preventDefault()
      change({ ...p, scale: clampScale(p.scale * Math.exp(-event.deltaY * 0.004)) })
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [])

  const onPointerDown = (event) => {
    if (!onChange || event.button !== 0) return
    event.preventDefault()
    ref.current.focus()
    ref.current.setPointerCapture(event.pointerId)
    // Stage pixels per screen pixel.
    const k = size.width / ref.current.getBoundingClientRect().width
    drag.current = { start: position, x: event.clientX, y: event.clientY, k }
  }

  const onPointerMove = (event) => {
    const d = drag.current
    if (!d) return
    onChange({
      ...d.start,
      x: d.start.x + (event.clientX - d.x) * d.k,
      y: d.start.y + (event.clientY - d.y) * d.k,
    })
  }

  const endDrag = () => {
    drag.current = null
  }

  const onKeyDown = (event) => {
    const delta = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[event.key]
    if (!delta || !onChange) return
    event.preventDefault()
    onChange({ ...position, x: position.x + delta[0] * step, y: position.y + delta[1] * step })
  }

  return (
    <div
      ref={ref}
      className={onChange ? 'stage movable' : 'stage'}
      style={{ '--ratio': size.width / size.height, '--real': `${size.width}px`, aspectRatio: `${size.width} / ${size.height}` }}
      tabIndex={onChange ? 0 : undefined}
      aria-label={onChange ? `${size.label}. Drag or use arrow keys to move.` : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
    >
      {children}
      {shade &&
        LAYERS.filter((name) => shade[name]).map((name) => (
          <div key={name} className="shade" style={layerStyle(shade[name], shade)} />
        ))}
      {size.zone && <div className="zone" style={marginBox(size, size.zone)} />}
      {size.safe && <div className="safe" style={marginBox(size, size.safe)} />}
    </div>
  )
}
