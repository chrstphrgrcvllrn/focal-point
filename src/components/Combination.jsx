import { useEffect, useRef, useState } from 'react'
import { isEmptyOption, unseenPicks } from '../lib/combine.js'

const MIXED = 'mixed'

// The option lines of one tab's dropdown.
function Options({ options }) {
  return options.map((option) => (
    <option key={option.name} value={option.name}>
      {option.name}{isEmptyOption(option) ? ' (empty)' : ''}
    </option>
  ))
}

// On one preview: the option it takes from each workbook tab. A tab's only option is already in use.
export function CardCombination({ tabs, picks, label, onPick }) {
  return (
    <fieldset className="card-combination">
      <legend>Combination</legend>
      {tabs.map(({ name, options }) => (
        <label key={name}>
          <span title={name}>{name}</span>
          <select className={picks[name] ? undefined : 'unpicked'} value={picks[name]} aria-label={`${name} for ${label}`} onChange={(e) => onPick(name, e.target.value)}>
            {options.length > 1 && <option value="">Choose…</option>}
            <Options options={options} />
          </select>
        </label>
      ))}
    </fieldset>
  )
}

// The pop-up that sets every shown preview at once. A choice applies as it is made.
// `picks` is one per shown preview.
function SetAllDialog({ tabs, picks, onSetAll, onClose }) {
  const dialog = useRef(null)
  const unseen = unseenPicks(tabs, picks)

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    element.focus() // so no dropdown looks already picked
    return () => element.close()
  }, [])

  return (
    <dialog ref={dialog} className="set-all" aria-labelledby="set-all-title" tabIndex={-1}
      onCancel={(e) => { e.preventDefault(); onClose() }}>
      <header>
        <strong id="set-all-title">Set all shown</strong>
        <span>{picks.length} {picks.length === 1 ? 'preview' : 'previews'}</span>
      </header>
      <div className="set-all-body">
        {tabs.map(({ name, options }) => {
          const values = [...new Set(picks.map((p) => p[name]))]
          return (
            <label key={name}>
              {name}
              <select value={values.length > 1 ? MIXED : values[0] ?? ''} onChange={(e) => onSetAll(name, e.target.value)}>
                {values.length > 1 && <option value={MIXED} disabled>Mixed</option>}
                {options.length > 1 && <option value="">Choose…</option>}
                <Options options={options} />
              </select>
            </label>
          )
        })}
        {unseen.length > 0 && (
          <p>No change to a preview from {unseen.map((u) => `${u.tab} ${u.option} (${u.why})`).join(', ')}.</p>
        )}
      </div>
      <footer>
        <button type="button" className="primary" onClick={onClose}>Done</button>
      </footer>
    </dialog>
  )
}

export default function Combination({ tabs, picks, onSetAll }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="pill" disabled={!picks.length} onClick={() => setOpen(true)}>Set all shown…</button>
      {open && <SetAllDialog tabs={tabs} picks={picks} onSetAll={onSetAll} onClose={() => setOpen(false)} />}
    </>
  )
}
