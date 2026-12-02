import { ArrowUturnLeftIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import { applyEdits } from '../lib/feed.js'

// Spreadsheet column letters: 0 -> A, 26 -> AA.
const letters = (i) => (i >= 26 ? letters(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26))

export default function FeedTable({ feed, moved, gradients, content, onReset }) {
  const [editedOnly, setEditedOnly] = useState(false)
  const { table, edits } = applyEdits(feed, moved, gradients, content)
  const changed = new Set(edits.map((e) => e.row))
  const changedCells = new Set(edits.map((e) => `${e.row}:${e.column}`))
  // Position and content edits can be undone here; gradients are changed from the banner.
  const undo = new Map(
    edits.filter((e) => (e.column === feed.focalColumn && moved[e.key]) || content[e.key]).map((e) => [e.row, e.key]),
  )
  const width = Math.max(...table.map((row) => row.length))
  const columns = Array.from({ length: width }, (_, i) => i)
  const body = table
    .map((cells, index) => ({ cells, index }))
    .slice(feed.header + 1)
    .filter((row) => !editedOnly || changed.has(row.index))

  return (
    <section>
      <div className="table-bar">
        <label>
          <input type="checkbox" checked={editedOnly} onChange={(e) => setEditedOnly(e.target.checked)} />
          Edited rows only
        </label>
        <span>
          {changed.size} of {feed.rows.length} rows edited
        </span>
      </div>
      {feed.focalColumn < 0 && (
        <p className="bad">This sheet has no focalPoint column, so edited positions cannot be written into it.</p>
      )}
      {feed.cssColumn < 0 && Object.keys(gradients).length > 0 && (
        <p className="bad">This sheet has no css_version column, so the gradient cannot be written into it.</p>
      )}
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Updated feed">
        <table>
          <thead>
            <tr>
              <th scope="col">Row</th>
              {columns.map((i) => (
                <th key={i} scope="col">
                  <small>{letters(i)}</small>
                  {table[feed.header][i]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map(({ cells, index }) => {
              const key = undo.get(index)
              return (
                <tr key={index}>
                  <th scope="row">
                    {index + 1}
                    {key && (
                      <button type="button" aria-label={`Undo edit on row ${index + 1}`} title="Undo this edit"
                        onClick={() => onReset(key)}>
                        <ArrowUturnLeftIcon className="icon small" />
                      </button>
                    )}
                  </th>
                  {columns.map((i) => (
                    <td key={i} className={changedCells.has(`${index}:${i}`) ? 'changed' : undefined} title={cells[i]}>
                      <div>{cells[i]}</div>
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {editedOnly && !body.length && <p>No rows edited yet.</p>}
    </section>
  )
}
