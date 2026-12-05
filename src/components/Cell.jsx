import { useState } from 'react'

// One sheet cell. Click (or Enter) to type; Enter or leaving saves, Escape cancels.
// With `options` (a template array field) it is a dropdown instead. `picture` is the image the
// value is matched to. `inherited` is the global file's value, shown while the cell is blank.
export default function Cell({ value, label, changed, wide, hue, options, onSave, picture, column, selected, inherited }) {
  const [draft, setDraft] = useState(null)
  const editing = draft !== null
  const className = [selected && 'selected', changed && 'changed', wide && 'wide', onSave && 'editable', editing && 'editing', hue !== undefined && 'named', inherited && 'inherited'].filter(Boolean).join(' ')

  if (options && onSave) {
    return (
      <td data-column={column} className={['choice', selected && 'selected', changed && 'changed', inherited && 'inherited'].filter(Boolean).join(' ')}>
        <select aria-label={label} value={value} onChange={(e) => onSave(e.target.value)}>
          {/* A value the template doesn't list stays selectable, so nothing is changed by showing it. */}
          {[...new Set(['', ...options, value])].map((option) => (
            <option key={option} value={option}>{option || (inherited ? `${inherited} (global)` : '(blank)')}</option>
          ))}
        </select>
      </td>
    )
  }

  const finish = (save) => {
    if (save && draft !== value) onSave(draft)
    setDraft(null)
  }
  const start = () => onSave && !editing && setDraft(value)

  return (
    <td data-column={column} className={className || undefined} style={hue === undefined ? undefined : { '--hue': hue }} title={editing ? undefined : inherited ? `From global: ${inherited}` : value} tabIndex={onSave && !editing ? 0 : undefined}
      onClick={start} onKeyDown={(e) => e.key === 'Enter' && !editing && (e.preventDefault(), start())}>
      {editing ? (
        <textarea
          autoFocus
          aria-label={label}
          rows={Math.min(8, Math.max(2, Math.ceil(draft.length / 32)))}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => finish(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') finish(false)
            else if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              finish(true)
            }
          }}
        />
      ) : picture ? (
        <div className="image-cell">
          <img src={picture} alt="" />
          <span>{inherited ?? value}</span>
          {inherited && <small className="from-global">global</small>}
        </div>
      ) : inherited ? (
        <div>{inherited} <small className="from-global">global</small></div>
      ) : (
        <div>{value}</div>
      )}
    </td>
  )
}
