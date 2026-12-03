import { useEffect, useRef } from 'react'
import Card from './Card.jsx'

// Current beside proposed for each size. Nothing is saved until approved.
export default function ProposalDialog({ cards, cardProps, onApprove, onApproveOne, onDiscard }) {
  const dialog = useRef(null)

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog ref={dialog} className="proposal" aria-label="Proposed positions"
      onCancel={(e) => {
        e.preventDefault()
        onDiscard()
      }}>
      <header>
        <strong>{cards.length} proposed positions, not applied yet</strong>
      </header>
      <div className="proposal-list">
        {cards.map((card) => (
          <Card key={card.key} card={card} {...cardProps(card)} onApprove={() => onApproveOne(card)} />
        ))}
      </div>
      <footer>
        <button type="button" onClick={onDiscard}>Discard</button>
        <button type="button" className="primary" onClick={onApprove}>Approve all</button>
      </footer>
    </dialog>
  )
}
