import { useEffect, useRef } from 'react'

// A yes / cancel question. Cancel has the focus, so Enter alone deletes nothing.
export default function ConfirmDialog({ question, detail, onYes, onCancel }) {
  const dialog = useRef(null)

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog ref={dialog} className="confirm" aria-labelledby="confirm-question"
      onCancel={(e) => { e.preventDefault(); onCancel() }}>
      <p id="confirm-question">{question}</p>
      {detail && <small>{detail}</small>}
      <footer>
        <button type="button" className="btn" autoFocus onClick={onCancel}>Cancel</button>
        <button type="button" className="btn btn-danger" onClick={onYes}>Yes, delete</button>
      </footer>
    </dialog>
  )
}
