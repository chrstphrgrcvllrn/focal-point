import Cell from './Cell.jsx'
import ColumnMenu from './ColumnMenu.jsx'
import ColumnSearch from './ColumnSearch.jsx'
import { useFrozenColumns } from '../hooks/useFrozenColumns.js'
import { useColumnWidths } from '../hooks/useColumnWidths.jsx'
import RowHeight from './RowHeight.jsx'
import { applyView, columnValues, headerRow, letters } from '../lib/tableView.js'

// A workbook tab without sizes, to look at only: it can be sorted and filtered, not edited.
export default function SheetTable({ sheet, sort, filters, onView, rowHeight, onRowHeight, widths, onWidths, frozen, onFrozen }) {
  const { table } = sheet
  const header = headerRow(table)
  const width = Math.max(0, ...table.map((row) => row.length))
  const columns = Array.from({ length: width }, (_, i) => i)
  const heading = (i) => (table[header]?.[i] ?? '').trim()
  const title = (i) => heading(i) || `Column ${letters(i)}`
  const wide = (i) => /^version name/i.test(heading(i))
  const all = table
    .map((cells, index) => ({ cells, index }))
    .slice(header + 1)
    .filter((row) => row.cells.some((cell) => cell.trim()))
  const shown = applyView(all, columns, title, sort, filters)

  const columnWidths = useColumnWidths(columns.map(title), widths, onWidths)
  const frozenCss = useFrozenColumns(columnWidths.id, columns.map(title), frozen)

  if (!width) return <p>This tab is empty.</p>

  return (
    <section>
      <div className="table-bar">
        <span>{all.length} rows</span>
        <RowHeight value={rowHeight} onChange={onRowHeight} />
        {shown.changed && (
          <button type="button" className="clear-view" onClick={() => onView({ sort: null, filters: {} })}>
            Clear sort &amp; filters · {shown.body.length} shown
          </button>
        )}
        {columnWidths.sized && (
          <button type="button" className="row-add" onClick={columnWidths.reset}>Reset widths</button>
        )}
        <span className="table-hint">View only: this tab has no Template column.</span>
      </div>
      <style>{columnWidths.css + frozenCss}</style>
      <div data-cols={columnWidths.id} className={`table-wrap ${rowHeight}`} tabIndex={0} role="region" aria-label={`${sheet.name} tab`}>
        <table>
          <thead>
            <tr>
              <th scope="col">Row</th>
              {columns.map((i) => (
                <th key={i} scope="col" className={wide(i) ? 'wide' : undefined}>
                  <ColumnSearch title={title(i)} filter={filters[title(i)]}
                    onFilter={(filter) => onView({ filters: { ...filters, [title(i)]: filter } })} />
                  <small>{letters(i)}</small>
                  <span className="column-head">
                    <span className="column-title">{heading(i)}</span>
                    <ColumnMenu
                      title={title(i)}
                      values={columnValues(all, i)}
                      dir={sort?.title === title(i) ? sort.dir : 0}
                      filter={filters[title(i)]}
                      frozen={frozen.includes(title(i))}
                      onFreeze={() => onFrozen(frozen.includes(title(i)) ? frozen.filter((t) => t !== title(i)) : [...frozen, title(i)])}
                      onSort={(dir) => onView({ sort: dir ? { title: title(i), dir } : null })}
                      onFilter={(filter) => onView({ filters: { ...filters, [title(i)]: filter } })}
                    />
                  </span>
                  {columnWidths.handle(title(i))}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.body.map(({ cells, index }) => (
              <tr key={index}>
                <th scope="row">{index + 1}</th>
                {columns.map((i) => (
                  <Cell key={i} value={cells[i] ?? ''} wide={wide(i)} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!shown.body.length && <p>{shown.filtered ? 'No rows match these filters.' : 'This tab has no rows.'}</p>}
    </section>
  )
}
