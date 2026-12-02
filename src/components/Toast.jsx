import { CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline'
import { useEffect } from 'react'

// A short notice that leaves by itself. `toast` is { id, text, failed, ms }; a new id restarts the clock.
export default function Toast({ toast, onDone }) {
  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(onDone, toast.ms ?? (toast.failed ? 5000 : 2500))
    return () => clearTimeout(timer)
  }, [toast, onDone])

  const Icon = toast?.failed ? ExclamationCircleIcon : CheckCircleIcon
  // The live region stays in the page, so screen readers hear what appears in it.
  return (
    <div className="toast-region" aria-live="polite">
      {toast && (
        <div key={toast.id} className={toast.failed ? 'toast failed' : 'toast'}>
          <Icon className="icon" /><span>{toast.text}</span>
        </div>
      )}
    </div>
  )
}
