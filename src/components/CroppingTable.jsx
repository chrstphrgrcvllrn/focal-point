import { ClipboardDocumentIcon } from '@heroicons/react/24/outline'
import { useRef } from 'react'
import { useCellSelection } from '../hooks/useCellSelection.js'
import { matchPaths } from '../lib/imagePaths.js'
import { toCss } from '../lib/position.js'

const COLUMNS = [0, 1, 2, 3] // name, dimension, imgBackground, CSS

// One line per design and ticked size, from the final file, with the position as saved. Cells
// highlight and copy like the Feed table's; nothing here can be pasted into.
export default function CroppingTable({ cards, designs, paths, onPaths, onCopy }) {
  const body = useRef(null)
  const matched = matchPaths(paths, designs)
  const lines = designs.flatMap((design) => cards.filter((card) => card.versionId === design.id).map((card) => ({
    key: card.key,
    values: [
      design.name === design.file ? design.file : `${design.name} · ${design.file}`,
      `${card.size.width}×${card.size.height}`,
      matched[design.id] ?? '',
      toCss(card.after),
    ],
  })))
  const selection = useCellSelection({
    body,
    rows: lines.map((_, i) => i),
    columns: COLUMNS,
    valueAt: (line, column) => lines[line].values[column],
    onPaste: () => {},
  })

  if (!lines.length) return <p>Nothing to list yet: it needs a final.jpg and a ticked size.</p>
  return (
    <>
      <label className="cropping-paths">
        Image paths, one per line. Each is matched to its image by filename.
        <textarea rows={4} value={paths} spellCheck="false" placeholder=":hoxton/…/name.jpg"
          onChange={(e) => onPaths(e.target.value)} />
      </label>
      <p className="cropping-hint" role="status">
        {selection.count > 0
          ? `${selection.count} ${selection.count === 1 ? 'cell' : 'cells'} highlighted. Cmd+C (Ctrl+C) copies, Escape clears.`
          : 'Shift + click or drag to highlight cells, then copy.'}
      </p>
      <div className="table-wrap cropping-table">
        <table>
          <thead>
            <tr><th>Name</th><th>Dimension</th><th>imgBackground</th><th>CSS</th></tr>
          </thead>
          <tbody ref={body} {...selection.handlers}>
            {lines.map(({ key, values }, line) => (
              <tr key={key} data-line={line}>
                {values.map((value, column) => (
                  <td key={column} data-column={column} className={selection.isSelected(line, column) ? 'selected' : undefined}>
                    {column < 3 ? value : (
                      <>
                        <button type="button" aria-label={`Copy CSS for ${values[0]} ${values[1]}`}
                          title="Copy to clipboard" onClick={() => onCopy(value)}>
                          <ClipboardDocumentIcon className="icon small" />
                        </button>
                        <code>{value}</code>
                      </>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
