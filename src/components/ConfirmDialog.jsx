import { useEffect, useRef } from 'react'

// A yes / cancel question. Cancel has the focus, so Enter alone changes nothing.
export default function ConfirmDialog({ question, detail, yes = 'Yes, delete', tone = 'btn-danger', onYes, onCancel }) {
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
        <button type="button" className={`btn ${tone}`} onClick={onYes}>{yes}</button>
      </footer>
    </dialog>
  )
}
