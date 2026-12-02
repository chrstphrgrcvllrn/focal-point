import { useLayoutEffect, useState } from 'react'

// Frozen columns stay on screen while scrolling sideways, side by side after the Row column.
// `id` is the table wrapper's data-cols; `titles` are the shown columns in order.
export function useFrozenColumns(id, titles, frozen) {
  const [css, setCss] = useState('')
  const columns = titles.flatMap((title, i) => (frozen.includes(title) ? [i + 2] : []))
  const key = `${titles.length}:${columns.join(',')}`

  useLayoutEffect(() => {
    const scope = `[data-cols="${id}"]`
    const headings = [...(document.querySelector(scope)?.querySelectorAll('thead th') ?? [])]
    const wanted = key.split(':')[1].split(',').filter(Boolean).map(Number)
    // Each one sticks where the Row column and the frozen ones before it end.
    const measure = () => {
      let left = headings[0]?.getBoundingClientRect().width ?? 0
      setCss(
        wanted
          .flatMap((n) => {
            if (!headings[n - 1]) return []
            const cell = `:nth-child(${n})`
            const rule = [
              `${scope} thead th${cell} { left: ${left}px; z-index: 2; }`,
              `${scope} tbody td${cell} { position: sticky; left: ${left}px; z-index: 1; }`,
              `${scope} :is(th, td)${cell} { box-shadow: inset -2px 0 0 var(--brand); }`,
            ]
            left += headings[n - 1].getBoundingClientRect().width
            return rule
          })
          .join('\n'),
      )
    }
    measure()
    // Widths change with resizing, row height and edits.
    const observer = new ResizeObserver(measure)
    for (const heading of headings) observer.observe(heading)
    return () => observer.disconnect()
  }, [id, key])

  return css
}
