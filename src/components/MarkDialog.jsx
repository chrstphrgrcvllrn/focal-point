import { useEffect, useRef, useState } from 'react'

const clamp = (n) => Math.min(1, Math.max(0, n))

// Draw a box around the car, or click once for a point.
export default function MarkDialog({ image, name, initial, onCancel, onPreview }) {
  const dialog = useRef(null)
  const start = useRef(null)
  const [mark, setMark] = useState(initial ?? null)

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  const point = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    return {
      x: clamp((event.clientX - bounds.left) / bounds.width),
      y: clamp((event.clientY - bounds.top) / bounds.height),
      px: event.clientX,
      py: event.clientY,
    }
  }

  const onPointerDown = (event) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    start.current = point(event)
    setMark({ x: start.current.x, y: start.current.y, w: 0, h: 0 })
  }

  const onPointerMove = (event) => {
    const from = start.current
    if (!from) return
    const to = point(event)
    // A few pixels of wobble is still a click.
    if (Math.hypot(to.px - from.px, to.py - from.py) < 6) return
    setMark({ x: Math.min(from.x, to.x), y: Math.min(from.y, to.y), w: Math.abs(to.x - from.x), h: Math.abs(to.y - from.y) })
  }

  const endDrag = () => {
    start.current = null
  }

  const isPoint = mark && (mark.w === 0 || mark.h === 0)

  return (
    <dialog ref={dialog} onCancel={onCancel} aria-label={`Mark the car in ${name}`}>
      <p>
        <strong>Drag a box around the car</strong> to set position and size, or <strong>click one point</strong>{' '}
        to set position only.
      </p>
      <div className="mark-area" onPointerDown={onPointerDown} onPointerMove={onPointerMove}
        onPointerUp={endDrag} onPointerCancel={endDrag}>
        <img src={image.url} alt={name} draggable="false" />
        {mark && (
          <div
            className={isPoint ? 'mark point' : 'mark'}
            style={{ left: `${mark.x * 100}%`, top: `${mark.y * 100}%`, width: `${mark.w * 100}%`, height: `${mark.h * 100}%` }}
          />
        )}
      </div>
      <div className="pad">
        <button type="button" disabled={!mark} onClick={() => onPreview(isPoint ? { ...mark, w: 0, h: 0 } : mark)}>
          Preview positions
        </button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </dialog>
  )
}
