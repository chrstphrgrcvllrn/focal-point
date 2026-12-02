import { ArrowDownIcon, ArrowUpIcon, FunnelIcon, LockClosedIcon } from '@heroicons/react/24/outline'
import { useId, useRef, useState } from 'react'
import { isFiltering } from '../lib/tableView.js'

// Sort and filter for one column. A popover, so the table's scroll box doesn't clip it.
export default function ColumnMenu({ title, values, dir, filter = {}, onSort, onFilter, frozen, onFreeze }) {
  const id = useId()
  const button = useRef(null)
  const [open, setOpen] = useState(false)
  const [place, setPlace] = useState({})
  const excluded = filter.excluded ?? []
  const unticked = values.filter((value) => excluded.includes(value)).length
  const Icon = dir === 1 ? ArrowUpIcon : dir === -1 ? ArrowDownIcon : FunnelIcon
  // A frozen column shows a lock beside its heading.

  const toggle = (event) => {
    const opening = event.newState === 'open'
    if (opening) {
      const box = button.current.getBoundingClientRect()
      setPlace({ top: box.bottom + 4, left: Math.max(8, Math.min(box.left, window.innerWidth - 288)) })
    }
    setOpen(opening)
  }

  return (
    <>
      {frozen && <LockClosedIcon className="icon small column-lock" aria-label={`${title} is frozen`} />}
      <button ref={button} type="button" popoverTarget={id} aria-label={`Sort or filter ${title}`}
        className={dir || isFiltering(filter) ? 'column-button on' : 'column-button'}>
        <Icon className="icon small" />
      </button>
      <div id={id} popover="auto" className="column-menu" style={place} onToggle={toggle}>
        {open && (
          <>
            <div className="select-all">
              <button type="button" aria-pressed={dir === 1} onClick={() => onSort(dir === 1 ? 0 : 1)}>
                <ArrowUpIcon className="icon small" />A to Z
              </button>
              <button type="button" aria-pressed={dir === -1} onClick={() => onSort(dir === -1 ? 0 : -1)}>
                <ArrowDownIcon className="icon small" />Z to A
              </button>
            </div>
            <div className="select-all">
              <button type="button" aria-pressed={frozen} onClick={onFreeze}>
                <LockClosedIcon className="icon small" />{frozen ? 'Unfreeze column' : 'Freeze column'}
              </button>
            </div>
            <input type="search" aria-label={`${title} contains`} placeholder="Contains…" value={filter.text ?? ''}
              onChange={(e) => onFilter({ ...filter, text: e.target.value })} />
            <label className="check column-all">
              <input type="checkbox" checked={!unticked} onChange={() => onFilter({ ...filter, excluded: unticked ? [] : values })}
                ref={(box) => { if (box) box.indeterminate = unticked > 0 && unticked < values.length }} />
              <span>Select all</span>
            </label>
            <div className="column-values">
              {values.map((value) => (
                <label key={value} className="check" title={value}>
                  <input type="checkbox" checked={!excluded.includes(value)}
                    onChange={(e) => onFilter({
                      ...filter,
                      excluded: e.target.checked ? excluded.filter((v) => v !== value) : [...excluded, value],
                    })} />
                  <span>{value || '(blank)'}</span>
                </label>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}
