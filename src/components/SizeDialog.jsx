import { XMarkIcon } from '@heroicons/react/24/outline'
import { useEffect, useRef, useState } from 'react'
import { customSize, listedSizes, sizeKind } from '../data/presets.js'

const TABS = [['social', 'Social'], ['display', 'Display'], ['custom', 'Custom']]

// Asks which sizes to preview. Nothing is ticked unless the user ticked it before. `onAdd` and
// `onRemove` are for the user's own sizes; without them (a feed) the rows decide the sizes.
export default function SizeDialog({ sizes, chosen, onAdd, onRemove, onDone, onClose }) {
  const dialog = useRef(null)
  const [ticked, setTicked] = useState(() => new Set(chosen))
  const [tab, setTab] = useState('social')
  const [typed, setTyped] = useState({ width: '', height: '' })
  const count = sizes.filter((size) => ticked.has(size.id)).length
  const listed = listedSizes(sizes).filter((size) => sizeKind(size) === tab)
  const next = customSize(typed.width, typed.height)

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

  // A typed size that is already listed is just ticked, on its own tab.
  const add = () => {
    if (!next) return
    const existing = sizes.find((size) => size.id === next.id)
    if (existing) setTab(sizeKind(existing))
    else onAdd(next)
    tick([next.id], true)
    setTyped({ width: '', height: '' })
  }

  const field = (name, label) => (
    <input type="number" inputMode="numeric" aria-label={label} placeholder={label}
      min="1" value={typed[name]}
      onChange={(e) => setTyped({ ...typed, [name]: e.target.value })}
      // Enter adds the size rather than closing the pop-up.
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
  )

  return (
    <dialog ref={dialog} className="size-dialog" aria-labelledby="size-title"
      onCancel={(e) => { e.preventDefault(); onClose() }}>
      <form onSubmit={(e) => { e.preventDefault(); onDone([...ticked]) }}>
        <header>
          <strong id="size-title">Which sizes do you need?</strong>
        </header>
        <div className="size-tabs" role="tablist">
          {TABS.map(([id, name]) => {
            const on = sizes.filter((size) => sizeKind(size) === id && ticked.has(size.id)).length
            return (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
                {name}{on > 0 && <span>{on}</span>}
              </button>
            )
          })}
        </div>
        <div className="size-body" role="tabpanel">
          {tab === 'custom' && (onAdd ? (
            <div className="size-add">
              {field('width', 'Width')}×{field('height', 'Height')}
              <button type="button" disabled={!next} onClick={add}>Add size</button>
            </div>
          ) : (
            <p className="menu-note">Your feed decides the sizes. For another size, add a row with it in the Feed table.</p>
          ))}
          {listed.length > 0 ? (
            <>
              <div className="select-all">
                <button type="button" onClick={() => tick(listed.map((size) => size.id), true)}>All</button>
                <button type="button" onClick={() => tick(listed.map((size) => size.id), false)}>None</button>
              </div>
              <div className="size-list">
                {listed.map((size) => (
                  <div key={size.id} className="size-row">
                    <label className="check">
                      <input type="checkbox" checked={ticked.has(size.id)} onChange={(e) => tick([size.id], e.target.checked)} />
                      {size.label}
                    </label>
                    {size.set === 'custom' && onRemove && (
                      <button type="button" className="size-delete" aria-label={`Remove size ${size.label}`} title="Remove this size"
                        onClick={() => { tick([size.id], false); onRemove(size.id) }}>
                        <XMarkIcon className="icon small" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : tab !== 'custom' && <p className="menu-note">No {tab} sizes in your feed.</p>}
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
