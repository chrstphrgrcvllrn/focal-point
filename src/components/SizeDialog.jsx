import { useEffect, useRef, useState } from 'react'

// Asks which sizes to preview. Nothing is ticked unless the user ticked it before.
export default function SizeDialog({ sizes, chosen, set, hasFeed, onSet, onDone, onClose }) {
  const dialog = useRef(null)
  const [ticked, setTicked] = useState(() => new Set(chosen))
  const count = sizes.filter((size) => ticked.has(size.id)).length

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  const tick = (ids, on) =>
    setTicked((current) => {
      const next = new Set(current)
      for (const id of ids) next[on ? 'add' : 'delete'](id)
      return next
    })

  return (
    <dialog ref={dialog} className="size-dialog" aria-labelledby="size-title"
      onCancel={(e) => { e.preventDefault(); onClose() }}>
      <form onSubmit={(e) => { e.preventDefault(); onDone([...ticked]) }}>
        <header>
          <strong id="size-title">Which sizes do you need?</strong>
        </header>
        <div className="size-body">
          <label className="field">
            From:
            <select value={set} onChange={(e) => onSet(e.target.value)}>
              {hasFeed && <option value="feed">Feed rows</option>}
              <option value="template">Template sizes</option>
              <option value="social">Social sizes</option>
            </select>
          </label>
          <div className="select-all">
            <button type="button" onClick={() => tick(sizes.map((size) => size.id), true)}>All</button>
            <button type="button" onClick={() => tick(sizes.map((size) => size.id), false)}>None</button>
          </div>
          <div className="size-list">
            {sizes.map((size) => (
              <label key={size.id} className="check">
                <input type="checkbox" checked={ticked.has(size.id)} onChange={(e) => tick([size.id], e.target.checked)} />
                {size.label}
              </label>
            ))}
          </div>
        </div>
        <footer>
          <button type="button" onClick={onClose}>Later</button>
          <button type="submit" className="primary" disabled={!count}>
            Show {count || ''} {count === 1 ? 'size' : 'sizes'}
          </button>
        </footer>
      </form>
    </dialog>
  )
}
