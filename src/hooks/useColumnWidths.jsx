import { useId, useRef, useState } from 'react'

const clamp = (width) => Math.min(900, Math.max(48, Math.round(width)))

// Drag a heading's right edge to size its column. Widths are saved by heading, once the drag ends.
// `titles` are the shown columns in order, after the Row column.
export function useColumnWidths(titles, saved, onSave) {
  const id = useId()
  const [drag, setDrag] = useState(null) // { title, width } while dragging
  const start = useRef(null)
  const widths = drag ? { ...saved, [drag.title]: drag.width } : saved

  const css = titles
    .flatMap((title, i) => {
      if (!widths[title]) return []
      const scope = `[data-cols="${id}"]`
      const column = `:nth-child(${i + 2})`
      const size = `${widths[title]}px !important`
      return [
        `${scope} thead th${column} { min-width: 0 !important; }`,
        `${scope} thead th${column} .column-head, ${scope} tbody td${column} > * { box-sizing: border-box; width: ${size}; min-width: ${size}; max-width: ${size}; }`,
      ]
    })
    .join('\n')

  const without = (title) => Object.fromEntries(Object.entries(saved).filter(([name]) => name !== title))
  const currentWidth = (handle) => handle.parentElement.querySelector('.column-head').offsetWidth

  const handle = (title) => (
    <span
      className={drag?.title === title ? 'resize on' : 'resize'}
      role="separator"
      aria-orientation="vertical"
      aria-label={`Width of ${title}`}
      title="Drag to resize. Double-click to reset."
      tabIndex={0}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        start.current = { x: e.clientX, width: currentWidth(e.currentTarget) }
      }}
      onPointerMove={(e) => {
        if (start.current) setDrag({ title, width: clamp(start.current.width + e.clientX - start.current.x) })
      }}
      onLostPointerCapture={() => {
        start.current = null
        if (drag) onSave({ ...saved, [drag.title]: drag.width })
        setDrag(null)
      }}
      onDoubleClick={() => onSave(without(title))}
      onKeyDown={(e) => {
        const step = { ArrowLeft: -20, ArrowRight: 20 }[e.key]
        if (!step) return
        e.preventDefault()
        onSave({ ...saved, [title]: clamp(currentWidth(e.currentTarget) + step) })
      }}
    />
  )

  const sized = titles.some((title) => saved[title])
  const reset = () => onSave(Object.fromEntries(Object.entries(saved).filter(([name]) => !titles.includes(name))))

  return { id, css, handle, sized, reset }
}
