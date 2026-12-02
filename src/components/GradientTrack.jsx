import { clamp, cssBackground } from '../lib/gradient.js'

const KEYS = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }

// The layer as a strip: click to add a stop, drag the handles to move them.
export default function GradientTrack({ layer, setting, selected, onSelect, onAdd, onMove }) {
  const at = (event) => {
    const box = event.currentTarget.closest('.track').getBoundingClientRect()
    return Math.round(clamp(((event.clientX - box.left) / box.width) * 100, 0, 100) * 10) / 10
  }

  return (
    <div className="track">
      <div className="track-bar" title="Click to add a stop" onPointerDown={(e) => onAdd(at(e))}>
        <div style={{ background: cssBackground(layer, setting, 90) }} />
      </div>
      {layer.stops.map((stop, i) => (
        <button
          key={i}
          type="button"
          className="knob"
          aria-label={`Stop ${i + 1} at ${stop.pos}%`}
          aria-pressed={i === selected}
          style={{ left: `${clamp(stop.pos, 0, 100)}%`, background: stop.hex }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            onSelect(i)
          }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && onMove(i, at(e))}
          onKeyDown={(e) => {
            if (!KEYS[e.key]) return
            e.preventDefault()
            onSelect(i)
            onMove(i, clamp(stop.pos + KEYS[e.key] * (e.shiftKey ? 5 : 0.5), 0, 100))
          }}
        />
      ))}
    </div>
  )
}
