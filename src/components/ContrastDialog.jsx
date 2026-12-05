import { useEffect, useMemo, useRef, useState } from 'react'
import AdFrame from './AdFrame.jsx'
import { WEAK_SHARE } from '../lib/contrast.js'
import { checkContrast } from '../lib/contrastCheck.js'

const SHADOWS = ['0', '0.3', '0.5'] // 0 writes "no shadow" into the row
const DEFAULT_SHADOW = '0.3'

const NO_GUIDES = {}

// 0, 0.3 or 0.5, or nothing: pressing the chosen one again takes it back.
function ShadowChoice({ label, value, onChange }) {
  return (
    <div className="zoom" role="group" aria-label={label}>
      {SHADOWS.map((option) => (
        <button key={option} type="button" aria-pressed={value === option}
          onClick={() => onChange(value === option ? '' : option)}>
          {option}
        </button>
      ))}
    </div>
  )
}

// The creative itself, as the template draws it. `shadow` tries a value without saving it.
function Look({ card, template, uploads, field, shadow, caption }) {
  const { size, image, after } = card
  // Kept the same between renders, or the frame would reload on every tick.
  const data = useMemo(() => (shadow ? { ...card.data, [field]: shadow } : card.data), [card, field, shadow])
  return (
    <figure>
      <figcaption>{caption}</figcaption>
      <div className="look" style={{ aspectRatio: `${size.width} / ${size.height}`, width: `min(100%, ${(420 * size.width) / size.height}px)` }}>
        <AdFrame template={template} data={data} platform={card.data.ad_platform || size.platform || 'Default'}
          imageUrl={image.url} guides={NO_GUIDES} uploads={uploads} size={size} position={after} />
      </div>
    </figure>
  )
}

// Which feed rows have text (`check`, see CHECKS) that is hard to read on their photo, with a shadow
// added only to the rows with a value chosen here, each starting at DEFAULT_SHADOW. `cards` are the feed's cards; those already shadowed
// are left alone.
export default function ContrastDialog({ check, cards, template, uploads, onApply, onView, onClose }) {
  const dialog = useRef(null)
  // What is checked is fixed when the pop-up opens, so applying doesn't start it again.
  const [job] = useState(() => {
    const withImage = cards.filter((card) => card.image)
    const todo = withImage.filter((card) => !(parseFloat(card.data[check.field]) > 0))
    return { check, todo, template, uploads, noImage: cards.length - withImage.length, shadowed: withImage.length - todo.length }
  })
  const [results, setResults] = useState([]) // { card, found }
  const [error, setError] = useState('')
  const [shadows, setShadows] = useState({}) // row key -> value

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  useEffect(() => {
    let stopped = false
    const found = []
    checkContrast(job.todo, {
      check: job.check,
      template: job.template,
      uploads: job.uploads,
      stopped: () => stopped,
      onResult: (card, result) => {
        if (stopped) return
        found.push({ card, found: result })
        setResults([...found])
        // Only as it is first listed, so a choice taken back stays back.
        if (result && result.share >= WEAK_SHARE) setShadows((last) => ({ [card.key]: DEFAULT_SHADOW, ...last }))
      },
    }).catch((e) => !stopped && setError(e.message))
    return () => {
      stopped = true
    }
  }, [job])

  const running = results.length < job.todo.length && !error
  const weak = results.filter((r) => r.found && r.found.share >= WEAK_SHARE)
  const without = results.filter((r) => !r.found).length
  const chosen = weak.filter((r) => shadows[r.card.key])
  const choose = (keys, value) =>
    setShadows((last) => ({ ...last, ...Object.fromEntries(keys.map((key) => [key, value])) }))
  // The value every listed row has, if they agree.
  const every = weak.length && weak.every((r) => shadows[r.card.key] === shadows[weak[0].card.key]) ? shadows[weak[0].card.key] : ''

  return (
    <dialog ref={dialog} className="noimage headlines" aria-label={check.title}
      onCancel={(e) => { e.preventDefault(); onClose() }}>
      <header>
        <strong>{check.title}</strong>
        <p role="status">
          {running ? `Checking ${results.length + 1} of ${job.todo.length}…`
            : `${weak.length} hard to read, of ${results.length - without} rows checked.`}
          {job.noImage > 0 && ` ${job.noImage} rows have no image added.`}
          {job.shadowed > 0 && ` ${job.shadowed} already have a shadow.`}
          {without > 0 && ` ${without} show no ${check.noun}.`}
        </p>
        <p className="menu-hint">Listed: a quarter or more of the photo behind a line of the {check.noun} is under {check.min}:1 contrast. CSS gradients are not counted.</p>
        {error && <p className="bad">{error}</p>}
      </header>
      <div className="noimage-list">
        {!running && !error && !weak.length && <p>No {check.noun} needs a shadow.</p>}
        {weak.length > 0 && (
          <div className="noimage-all headline-shadow">
            <span>All {weak.length} rows:</span>
            <ShadowChoice label="Shadow for all rows" value={every} onChange={(value) => choose(weak.map((r) => r.card.key), value)} />
          </div>
        )}
        {weak.map(({ card, found }) => (
          <div key={card.key} className="headline-row">
            <div className="headline-about">
              <span className="headline-name"><b>Row {card.row}</b> {card.title} · {card.size.width}×{card.size.height}</span>
              <em>{Math.round(found.share * 100)}% under {check.min}:1 · typical {found.typical.toFixed(1)}:1</em>
              <ShadowChoice label={`Shadow for row ${card.row}`} value={shadows[card.key] ?? ''} onChange={(value) => choose([card.key], value)} />
              <button type="button" className="btn" onClick={() => onView(card.key)}>View in feed</button>
            </div>
            <div className="headline-looks">
              <Look card={card} template={job.template} uploads={job.uploads} field={check.field} caption="Now" />
              {shadows[card.key] && (
                <Look card={card} template={job.template} uploads={job.uploads} field={check.field}
                  shadow={shadows[card.key]} caption={`With ${check.field} ${shadows[card.key]}`} />
              )}
            </div>
          </div>
        ))}
      </div>
      <footer>
        <button type="button" className="btn" onClick={onClose}>Close</button>
        <button type="button" className="btn btn-primary" disabled={!chosen.length}
          onClick={() => onApply(chosen.map((r) => [r.card.key, shadows[r.card.key]]))}>
          Set {check.field} ({chosen.length})
        </button>
      </footer>
    </dialog>
  )
}
