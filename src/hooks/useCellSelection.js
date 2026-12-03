// Shift + click (or Shift + drag) highlights a block of table cells; paste then writes into all of
// them, and copy takes them. `rows` and `columns` are what is on screen, in order.
import { useEffect, useRef, useState } from 'react'
import { clipboardGrid, copyGrid, pasteTargets, rectangle } from '../lib/paste.js'

const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)

export function useCellSelection({ body, rows, columns, valueAt, onPaste }) {
  const anchor = useRef(null) // { line, column } the block grows from
  const dragging = useRef(false)
  const [block, setBlock] = useState(null) // { from, to }, each { line, column }

  const position = (cell) => ({ row: rows.indexOf(cell.line), column: columns.indexOf(cell.column) })
  const ends = block && [position(block.from), position(block.to)]
  // A sort, filter or hidden column that takes an end off screen drops the highlight.
  const area = ends && ends.every((p) => p.row >= 0 && p.column >= 0) ? rectangle(...ends) : null

  // Document listeners read what the latest render showed.
  const latest = useRef(null)
  useEffect(() => {
    latest.current = { area, rows, columns, valueAt, onPaste }
  })

  useEffect(() => {
    const values = (current) => {
      const { top, bottom, left, right } = current.area
      return current.rows.slice(top, bottom + 1).map((line) =>
        current.columns.slice(left, right + 1).map((column) => current.valueAt(line, column)))
    }
    const paste = (event) => {
      const current = latest.current
      if (!current.area || typing()) return
      const grid = clipboardGrid(event.clipboardData.getData('text/plain'), event.clipboardData.getData('text/html'))
      const targets = pasteTargets(grid, current.area, { rows: current.rows.length, columns: current.columns.length })
      if (!targets.length) return
      event.preventDefault()
      current.onPaste(targets.map((t) => ({ line: current.rows[t.row], column: current.columns[t.column], value: t.value })))
    }
    const copy = (event) => {
      const current = latest.current
      if (!current.area || typing()) return
      event.preventDefault()
      event.clipboardData.setData('text/plain', copyGrid(values(current)))
      // Marks it as a block, so a single column pastes back cell by cell.
      event.clipboardData.setData('text/html', '<table></table>')
    }
    // Forgets the starting cell too, so the next Shift + click begins a new block.
    const clear = () => {
      anchor.current = null
      setBlock(null)
    }
    const away = (event) => !body.current?.contains(event.target) && clear()
    const key = (event) => event.key === 'Escape' && clear()
    const up = () => (dragging.current = false)
    const listeners = [['paste', paste], ['copy', copy], ['mousedown', away], ['keydown', key], ['mouseup', up]]
    for (const [type, listener] of listeners) document.addEventListener(type, listener)
    return () => {
      for (const [type, listener] of listeners) document.removeEventListener(type, listener)
    }
  }, [body])

  const cellOf = (event) => {
    const td = event.target.closest('td')
    return td && { line: Number(td.closest('tr').dataset.line), column: Number(td.dataset.column) }
  }

  const handlers = {
    onMouseDownCapture: (event) => {
      const cell = cellOf(event)
      if (!cell || event.button !== 0) return
      if (!event.shiftKey) {
        anchor.current = cell
        setBlock(null)
        return
      }
      // No text selection or dropdown; whatever was being typed is saved first.
      event.preventDefault()
      document.activeElement?.blur()
      window.getSelection()?.removeAllRanges()
      anchor.current ??= cell
      dragging.current = true
      setBlock({ from: anchor.current, to: cell })
    },
    onMouseOver: (event) => {
      const cell = dragging.current && cellOf(event)
      if (cell) setBlock({ from: anchor.current, to: cell })
    },
    // A shift click highlights; it doesn't open the cell.
    onClickCapture: (event) => {
      if (event.shiftKey && cellOf(event)) event.stopPropagation()
    },
  }

  const isSelected = (line, column) => {
    if (!area) return false
    const { row, column: at } = position({ line, column })
    return row >= area.top && row <= area.bottom && at >= area.left && at <= area.right
  }

  const count = area ? (area.bottom - area.top + 1) * (area.right - area.left + 1) : 0
  return { handlers, isSelected, count }
}
