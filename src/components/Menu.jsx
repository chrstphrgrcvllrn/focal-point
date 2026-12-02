import { ChevronDownIcon } from '@heroicons/react/24/outline'
import { useEffect, useRef } from 'react'

// A button that opens a small panel. Closes on Escape or a click elsewhere.
export default function Menu({ label, ariaLabel, className = 'pill', align = 'right', children }) {
  const menu = useRef(null)

  useEffect(() => {
    const close = (event) => {
      const element = menu.current
      if (!element?.open) return
      if (event.type === 'keydown') {
        if (event.key !== 'Escape') return
        element.querySelector('summary').focus()
      } else if (element.contains(event.target)) return
      element.open = false
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [])

  return (
    <details ref={menu} className="menu">
      <summary className={className} aria-label={ariaLabel}>
        {label}
        {!ariaLabel && <ChevronDownIcon className="icon small" />}
      </summary>
      {/* Choosing an action closes the menu; ticking a box doesn't. */}
      <div className={`menu-panel ${align}`}
        onClick={(e) => e.target.closest('button') && (menu.current.open = false)}>
        {children}
      </div>
    </details>
  )
}
