import { useState } from 'react'

// One sheet cell. Click (or Enter) to type; Enter or leaving saves, Escape cancels.
// With `options` (a template array field) it is a dropdown instead.
export default function Cell({ value, label, changed, wide, hue, options, onSave }) {
  const [draft, setDraft] = useState(null)
  const editing = draft !== null
  const className = [changed && 'changed', wide && 'wide', onSave && 'editable', editing && 'editing', hue !== undefined && 'named'].filter(Boolean).join(' ')

  if (options && onSave) {
    return (
      <td className={['choice', changed && 'changed'].filter(Boolean).join(' ')}>
        <select aria-label={label} value={value} onChange={(e) => onSave(e.target.value)}>
          {/* A value the template doesn't list stays selectable, so nothing is changed by showing it. */}
          {[...new Set(['', ...options, value])].map((option) => (
            <option key={option} value={option}>{option || '(blank)'}</option>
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
    <td className={className || undefined} style={hue === undefined ? undefined : { '--hue': hue }} title={editing ? undefined : value} tabIndex={onSave && !editing ? 0 : undefined}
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
      ) : (
        <div>{value}</div>
      )}
    </td>
  )
}
