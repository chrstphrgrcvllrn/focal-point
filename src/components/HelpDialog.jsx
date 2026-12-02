import { XMarkIcon } from '@heroicons/react/24/outline'
import { useEffect, useRef } from 'react'

const STEPS = [
  ['Add images', 'Then tick the sizes you need.'],
  ['Add your template', 'Optional: see the real text and elements.'],
  ['Add your feed', 'Optional: see the full output (XLSX or CSV).'],
]

const FAQ = [
  [
    'If I adjust an image, does it show in the feed?',
    'Yes, when Sizes is on Feed rows. See it in Feed table, then use Download updated to get the new file. Your original file is not changed. Adjustments on template or social sizes do not go into the feed.',
  ],
  [
    'If I refresh by accident, do I lose my work?',
    'No. Images, template, feed, positions and edits are saved in this browser. Anything not yet saved or approved is lost, such as an open Edit pop-up or proposed positions. Clearing browser data deletes everything.',
  ],
  [
    'Can I undo a change?',
    'Yes. Use Reset for position or Revert this banner in Edit.',
  ],
  [
    'My feed has Hoxton image paths (:hoxton/…). How do they show?',
    'The app does not connect to Hoxton, so it cannot fetch those images. If an image you upload has the same file name as the one in the path, your uploaded image is used. If not, the row asks you to add it.',
  ],
  ['Are my files uploaded anywhere?', 'No. They stay in this browser.'],
]

export default function HelpDialog({ onClose }) {
  const dialog = useRef(null)

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    element.querySelector('footer button').focus() // not the close icon, which is first
    return () => element.close()
  }, [])

  return (
    <dialog ref={dialog} className="help" aria-labelledby="help-title"
      onCancel={(e) => { e.preventDefault(); onClose() }}
      // A click on the dialog itself is a click on the backdrop.
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="help-box">
        <header>
          <strong id="help-title">How to use Focal point</strong>
          <button type="button" className="ghost" aria-label="Close help" onClick={onClose}>
            <XMarkIcon className="icon" />
          </button>
        </header>
        <div className="help-body">
          <p className="help-note">
            <b>Why use it:</b> you can see at once if your image is not enough for a size or version and needs
            extending. That banner gets a <b className="bad">red</b> background.
          </p>
          <ol>
            {STEPS.map(([title, text]) => (
              <li key={title}>
                <strong>{title}</strong>
                <div>{text}</div>
              </li>
            ))}
          </ol>
          <p>Drag a preview to position the image.</p>
          <h3>FAQ</h3>
          {FAQ.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
        <footer>
          <button type="button" className="primary" onClick={onClose}>Got it</button>
        </footer>
      </div>
    </dialog>
  )
}
