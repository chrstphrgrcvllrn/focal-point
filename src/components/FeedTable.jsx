import { NO_IMAGE, imageElements, isNoImage, needsNoImage, setNoImage, unusedRows } from '../lib/noimage.js'
import { ArrowUturnLeftIcon, DocumentDuplicateIcon, EyeIcon, PlusIcon, TrashIcon, NoSymbolIcon } from '@heroicons/react/24/outline'
import { useEffect, useRef, useState } from 'react'
import Cell from './Cell.jsx'
import ColumnMenu from './ColumnMenu.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import { useFrozenColumns } from '../hooks/useFrozenColumns.js'
import { useColumnWidths } from '../hooks/useColumnWidths.jsx'
import HideNoImage from './HideNoImage.jsx'
import Menu from './Menu.jsx'
import NoImageDialog from './NoImageDialog.jsx'
import RowHeight from './RowHeight.jsx'
import { applyEdits } from '../lib/feed.js'
import { applyView, columnValues, letters } from '../lib/tableView.js'

const NAME_HUES = [215, 140, 285, 350, 180, 255, 320, 100]

export default function FeedTable({ feed, moved, gradients, content, config, hidden, onHidden, sort, filters, onView, onEdit, onReset, onAdd, onDelete, onUndoRows, undoCount, rowHeight, widths, onWidths, frozen, onFrozen, jump, onJumped, onPreview, onContent, noImagePath, onNoImagePath, hideNoImage }) {
  const elements = imageElements(feed)
  const [asking, setAsking] = useState(false) // the noimage.png pop-up
  const unused = unusedRows(feed, content)
  const toSet = unused.some((row) => needsNoImage(row.data, elements.map((element) => element.name)))
  const [editedOnly, setEditedOnly] = useState(false)
  const [fresh, setFresh] = useState(null) // key of the row just added, to scroll to
  const wrap = useRef(null)
  const [found] = useState(jump) // the row a preview asked for stays marked while the table is open
  useEffect(() => {
    if (!found) return
    wrap.current.querySelector(`tr[data-key="${CSS.escape(found)}"]`)?.scrollIntoView({ block: 'center' })
    wrap.current.scrollLeft = 0
  }, [found])
  useEffect(() => {
    if (jump) onJumped()
  }, [jump, onJumped])
  const [doomed, setDoomed] = useState(null) // table line waiting for a yes
  useEffect(() => {
    if (fresh) wrap.current.querySelector(`tr[data-key="${fresh}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [fresh])
  const { table, edits } = applyEdits(feed, moved, gradients, content)
  const changed = new Set(edits.map((e) => e.row))
  const changedCells = new Set(edits.map((e) => `${e.row}:${e.column}`))
  // Position and content edits can be undone here; gradients are changed from the banner.
  const undo = new Map(
    edits.filter((e) => (e.column === feed.focalColumn && moved[e.key]) || content[e.key]).map((e) => [e.row, e.key]),
  )
  const added = feed.added ?? new Map() // table line -> key, for new rows
  const keys = new Map([...feed.rows.map((row) => [row.index, row.key]), ...added])
  const wide = (i) => /^version name/i.test((table[feed.header][i] ?? '').trim())
  const width = Math.max(...table.map((row) => row.length))
  const columns = Array.from({ length: width }, (_, i) => i)
  // Columns the template defines as an array, by its field name or the sheet's own.
  const choices = columns.map((i) => {
    const key = feed.keys[i]?.find((name) => config[name]?.type === 'array')
    return key && config[key].value.map((option) => option.label)
  })
  // Columns are remembered by their heading, so the choice holds for the next feed too.
  const title = (i) => (table[feed.header][i] ?? '').trim() || `Column ${letters(i)}`
  const visible = columns.filter((i) => !hidden.includes(title(i)))
  const empty = columns.filter((i) => feed.rows.every((row) => !(table[row.index][i] ?? '').trim()))
  // Each Version Name has a colour, shared by its rows; given out in sheet order so sorting keeps it.
  const nameColumn = columns.find(wide)
  const names = nameColumn === undefined ? [] : table.slice(feed.header + 1).map((row) => (row[nameColumn] ?? '').trim())
  // No yellow: that marks edited cells.
  const hues = new Map([...new Set(names.filter(Boolean))].map((name, i) => [name, NAME_HUES[i % NAME_HUES.length]]))
  const columnWidths = useColumnWidths(visible.map(title), widths, onWidths)
  const frozenCss = useFrozenColumns(columnWidths.id, visible.map(title), frozen)
  // Buttons inside the menu must not close it.
  const choose = (titles) => (event) => {
    event.stopPropagation()
    onHidden(titles)
  }
  const all = table.map((cells, index) => ({ cells, index })).slice(feed.header + 1)
  // Rows using noimage.png can be hidden from the table; the download keeps them.
  const uses = (row, name) => keys.has(row.index) && isNoImage(row.cells[elements.find((e) => e.name === name)?.column] ?? '')
  const listed = all
    .filter((row) => !editedOnly || changed.has(row.index) || added.has(row.index))
    .filter((row) => !hideNoImage.some((name) => uses(row, name)))
  const shown = applyView(listed, visible, title, sort, filters)
  const { body } = shown

  // A blank row would be hidden by a filter, so those are cleared first.
  const addBlank = (index) => {
    setEditedOnly(false)
    onView({ tableSort: null, tableFilters: {} })
    setFresh(onAdd(index, false))
  }

  const cell = (index, i) => (i === undefined ? '' : (table[index]?.[i] ?? '').trim())
  const sizeColumn = columns.find((i) => /^(template|width x height|size)/i.test(title(i)))
  // "See-1-Meta (1440x1440)", from whichever of the two the row has.
  const describe = (index) =>
    [cell(index, nameColumn), cell(index, sizeColumn) && `(${cell(index, sizeColumn)})`].filter(Boolean).join(' ')

  return (
    <section>
      <div className="table-bar">
        <Menu align="left" label={`Columns: ${visible.length === columns.length ? 'All' : `${visible.length} of ${columns.length}`}`}>
          <div className="select-all">
            <button type="button" onClick={choose([])}>All</button>
            <button type="button" onClick={choose(columns.map(title))}>None</button>
            <button type="button" disabled={!empty.length} onClick={choose(empty.map(title))}>Hide empty</button>
          </div>
          {columns.map((i) => (
            <label key={i} className="check">
              <input type="checkbox" checked={!hidden.includes(title(i))}
                onChange={(e) => onHidden(e.target.checked ? hidden.filter((t) => t !== title(i)) : [...hidden, title(i)])} />
              {title(i)}
            </label>
          ))}
        </Menu>
        {undoCount > 0 && (
          <button type="button" className="row-add" onClick={onUndoRows}>
            <ArrowUturnLeftIcon className="icon small" />Undo row change
          </button>
        )}
        {toSet && (
          <button type="button" className="row-add" onClick={() => setAsking(true)}>
            <NoSymbolIcon className="icon small" />Set {NO_IMAGE}…
          </button>
        )}
        {elements.length > 0 && (
          <HideNoImage chosen={hideNoImage} onChange={(names) => onView({ hideNoImageRowsIn: names })}
            options={elements.map(({ name }) => ({ name, count: all.filter((row) => uses(row, name)).length }))} />
        )}
        {asking && (
          <NoImageDialog rows={unused} elements={elements} path={noImagePath} onPath={onNoImagePath}
            onApply={(rows, columns, path) => { onContent(setNoImage(feed, content, rows, columns, path)); setAsking(false) }}
            onClose={() => setAsking(false)} />
        )}
        <RowHeight value={rowHeight} onChange={(height) => onView({ rowHeight: height })} />
        {columnWidths.sized && (
          <button type="button" className="row-add" onClick={columnWidths.reset}>Reset widths</button>
        )}
        <label>
          <input type="checkbox" checked={editedOnly} onChange={(e) => setEditedOnly(e.target.checked)} />
          Edited rows only
        </label>
        <span>
          {changed.size} of {feed.rows.length} rows edited{added.size > 0 && ` · ${added.size} new`}
        </span>
        {shown.changed && (
          <button type="button" className="clear-view" onClick={() => onView({ tableSort: null, tableFilters: {} })}>
            Clear sort &amp; filters · {body.length} shown
          </button>
        )}
        <span className="table-hint">Click a cell to edit it. Enter saves, Escape cancels.</span>
      </div>
      {feed.focalColumn < 0 && (
        <p className="bad">This sheet has no focalPoint column, so edited positions cannot be written into it.</p>
      )}
      {/* GRADIENT-OFF
      {feed.cssColumn < 0 && Object.keys(gradients).length > 0 && (
        <p className="bad">This sheet has no css_version column, so the gradient cannot be written into it.</p>
      )}
      */}
      {[...added.values()].some((key) => !feed.rows.some((row) => row.key === key)) && (
        <p className="edited">Type a size such as 1440x1440 in the new row’s Template column to see its preview.</p>
      )}
      <style>{columnWidths.css + frozenCss}</style>
      <div ref={wrap} data-cols={columnWidths.id} className={`table-wrap ${rowHeight}`} tabIndex={0} role="region" aria-label="Updated feed">
        <table>
          <thead>
            <tr>
              <th scope="col">Row</th>
              {visible.map((i) => (
                <th key={i} scope="col" className={wide(i) ? 'wide' : undefined}>
                  <small>{letters(i)}</small>
                  <span className="column-head">
                    <span className="column-title">{table[feed.header][i]}</span>
                    <ColumnMenu
                      title={title(i)}
                      values={columnValues(all, i)}
                      dir={sort?.title === title(i) ? sort.dir : 0}
                      filter={filters[title(i)]}
                      frozen={frozen.includes(title(i))}
                      onFreeze={() => onFrozen(frozen.includes(title(i)) ? frozen.filter((t) => t !== title(i)) : [...frozen, title(i)])}
                      onSort={(dir) => onView({ tableSort: dir ? { title: title(i), dir } : null })}
                      onFilter={(filter) => onView({ tableFilters: { ...filters, [title(i)]: filter } })}
                    />
                  </span>
                  {columnWidths.handle(title(i))}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map(({ cells, index }) => {
              const key = undo.get(index)
              return (
                <tr key={added.get(index) ?? index} data-key={keys.get(index)}
                  className={[added.has(index) && 'added', found && keys.get(index) === found && 'found'].filter(Boolean).join(' ') || undefined}>
                  <th scope="row">
                    <span className="row-number">{index + 1}</span>
                    {key && (
                      <button type="button" aria-label={`Undo edit on row ${index + 1}`} title="Undo this edit"
                        onClick={() => onReset(key)}>
                        <ArrowUturnLeftIcon className="icon small" />
                      </button>
                    )}
                    <span className="row-tools">
                      {/* Only rows with a size have a preview; others keep the gap so icons line up. */}
                      <button type="button" aria-label={`View row ${index + 1} in previews`} title="View in previews"
                        disabled={!feed.rows.some((row) => row.index === index)}
                        onClick={() => onPreview(keys.get(index))}>
                        <EyeIcon className="icon small" />
                      </button>
                      <button type="button" aria-label={`Duplicate row ${index + 1}`} title="Duplicate this row"
                        onClick={() => setFresh(onAdd(index, true))}>
                        <DocumentDuplicateIcon className="icon small" />
                      </button>
                      <button type="button" aria-label={`Delete row ${index + 1}`} title="Delete this row"
                        onClick={() => setDoomed(index)}>
                        <TrashIcon className="icon small" />
                      </button>
                    </span>
                  </th>
                  {visible.map((i) => (
                    <Cell
                      key={i}
                      value={cells[i] ?? ''}
                      label={`Row ${index + 1}, ${table[feed.header][i]}`}
                      changed={changedCells.has(`${index}:${i}`)}
                      wide={wide(i)}
                      hue={i === nameColumn ? hues.get((cells[i] ?? '').trim()) : undefined}
                      options={choices[i]}
                      // Only rows with a size are banners; other lines of the sheet stay as they are.
                      onSave={keys.has(index) ? (value) => onEdit(keys.get(index), i, value) : undefined}
                    />
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <button type="button" className="row-add bottom" onClick={() => addBlank(table.length - 1)}>
        <PlusIcon className="icon small" />Add blank row
      </button>
      {doomed !== null && (
        <ConfirmDialog
          question={`Are you sure you want to delete ${describe(doomed) || 'this blank row'}?`}
          detail={`Row ${doomed + 1}. You can bring it back with “Undo row change”.`}
          onCancel={() => setDoomed(null)}
          onYes={() => {
            setDoomed(null)
            onDelete(doomed)
          }}
        />
      )}
      {!body.length && <p>{shown.filtered ? 'No rows match these filters.' : editedOnly ? 'No rows edited yet.' : 'Every row uses noimage.png and is hidden.'}</p>}
    </section>
  )
}
