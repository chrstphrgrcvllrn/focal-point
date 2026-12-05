import { XMarkIcon } from '@heroicons/react/24/outline'
import { useEffect, useRef } from 'react'

// The three ways of using it: what each is for, and what it gives.
const SCENARIOS = [
  ['Images only', 'To find out early whether an image works across sizes.', [
    'Quick check of how an image crops across sizes, with no setup.',
    'See which sizes need the image extended, and by how many pixels.',
    'Copy the position CSS, or an AI prompt to extend the image.',
  ]],
  ['Template + images', 'To see the actual position in the template.', []],
  ['Template + images + feed (+ global)', 'To see the actual position with everything you need, before upload.', [
    'One preview per feed row.',
    'Global values fill the blanks, and the feed’s values win.',
    'Catch missing images, copy or options before upload.',
    'Check headline and legal readability, and download the updated feed.',
  ]],
]

// Grouped by the part of the app each question is about. [Brackets] mark what a question is
// about, which is shown in colour.
const FAQ = [
  ['General', [
    [
      'If I [refresh] by accident, do I lose my work?',
      'No. Images, template, feed, positions and edits are saved in this browser. Anything not yet saved or approved is lost, such as an open Edit pop-up or proposed positions. Clearing browser data deletes everything.',
    ],
    ['Are my [files uploaded] anywhere?', 'No. They stay in this browser.'],
  ]],
  ['Images', [
    [
      'My feed has [Hoxton image paths] (:hoxton/…). How do they show?',
      'The app does not connect to Hoxton, so it cannot fetch those images. If an image you upload has the same file name as the one in the path, your uploaded image is used. If not, the row asks you to add it.',
    ],
    [
      'What happens if I upload a file with the [same name]?',
      'It replaces the earlier one and keeps its mark, positions and sizes. The name must match exactly. If the new file has different pixel dimensions, check the positions.',
    ],
    [
      'How do I check which [Hoxton path] an image matched?',
      'Open Images: each image lists the paths the feed gives it, and a click copies one. An image that nothing uses says Not named in the feed.',
    ],
  ]],
  ['Previews', [
    [
      'Can I [undo] a change?',
      'Yes. Use Reset for position or Revert this banner in Edit.',
    ],
    [
      'What do the [Template guides] need?',
      'A loaded template that draws its own safe zone, car and grid guides, switched on by the show-safe, show-car and show-grid classes on its #container. A template may only have guides for some sizes. In a feed, safeZoneGuide, carPositionalGuide and gridGuide set to Show or Hide win over the toolbar buttons.',
    ],
    [
      'What is [Set all shown] for?',
      'It picks one workbook tab option (such as brand, offer or campaign details) for every preview currently shown, so you do not have to set them one by one. It follows your filters, and asks before replacing choices that differ. It needs a workbook with those tabs.',
    ],
    [
      'What does [Before] show?',
      'With a feed, the banner as you uploaded it, without your edits. Combination choices still apply. Without a feed, the position the image started at.',
    ],
    [
      'Where does an image sit if it has [no focalPoint]?',
      'Where the template puts it: centred, at its own size. A smaller image is enlarged until it covers the banner.',
    ],
    [
      'How do I move the car inside the [yellow line]?',
      'Use Mark car box / point on a preview, then drag a box around the car or click a point. Check the proposed positions and press Approve or Approve all.',
    ],
    [
      'What are the [red background] and the [Extend badge]?',
      'The image cannot fill that size, so it needs extending.',
    ],
    [
      'Why can’t I see any [previews]?',
      'No sizes are ticked, or the Stage or Images filters are hiding them. Rows made for another platform’s size are hidden until you include them under Sizes.',
    ],
    [
      'What is the [Safe zone] label on a preview?',
      'The platform whose safe zone is used: the row’s ad_platform, or the size’s usual platform if that is blank.',
    ],
    [
      'What does a [yellow Choose…] dropdown mean?',
      'No option has been picked for that workbook tab on this preview.',
    ],
    [
      'Why does a preview show [XXXX or Lorem ipsum]?',
      'The value is blank in both the feed and the global file, so the template’s default shows.',
    ],
  ]],
  ['Previews and Feed table', [
    [
      'How does [Stage] work?',
      'It reads the start of each Version Name: See, Think, Do or Care, with an optional number, followed by -, _ or a space. For example See-1-Meta_…, Think2_… or Do-1-…. Only the stages your feed has are listed, and the menu is hidden if no name starts that way.',
    ],
  ]],
  ['Check headlines and Check legal', [
    [
      'What do [Check headlines] and [Check legal] need?',
      'A template and a feed. The feed needs a shadowHeading column (for headlines) and a shadowLegal column (for legal text): that is where your chosen shadow value (0, 0.3 or 0.5) is written. The template needs the copyHeading and copyLegal text elements. Only rows with an added image are checked.',
    ],
  ]],
  ['Feed and download', [
    [
      'If I [adjust an image], does it show in the feed?',
      'Yes, with a feed loaded. See it in Feed table, then use Download updated to get the new file. Your original file is not changed. Adjustments made before a feed was loaded do not go into it.',
    ],
    [
      'What is the [global file] for, and which value wins?',
      'It fills the feed’s blank cells, matched by Version Name. The feed’s value for that size wins, then the global value, then the template’s default.',
    ],
    [
      'What does the [global badge] in the Feed table mean?',
      'The value comes from the global file. Typing in the cell overrides it.',
    ],
    [
      'What goes into the [download]?',
      'Your edits, moved positions and added or deleted rows. Values taken from the global file and Combination choices are not written.',
    ],
  ]],
  ['Limits', [
    [
      'Can I move my work to [another computer]?',
      'Not directly, as it stays in this browser. Download the updated feed and keep your images and template to load there.',
    ],
  ]],
]

const withTerms = (question) =>
  question.split(/\[(.*?)\]/).map((part, i) => (i % 2 ? <span key={i} className="help-term">{part}</span> : part))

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
        {/* Two columns, each scrolling on its own: the purpose, then the questions. */}
        <div className="help-body">
          <div className="help-column">
            <h3>Purpose</h3>
            <p>To see and compare image positions across sizes and versions before output.</p>
            {SCENARIOS.map(([title, purpose, points]) => (
              <section key={title}>
                <h4>{title}</h4>
                <p>{purpose}</p>
                {points.length > 0 && (
                  <ul>
                    {points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
          <div className="help-column">
            <h3>FAQ</h3>
            {FAQ.map(([group, questions]) => (
              <section key={group}>
                <h4>{group}</h4>
                {questions.map(([question, answer]) => (
                  <details key={question}>
                    <summary>{withTerms(question)}</summary>
                    <p>{answer}</p>
                  </details>
                ))}
              </section>
            ))}
          </div>
        </div>
        <footer>
          <button type="button" className="primary" onClick={onClose}>Got it</button>
        </footer>
      </div>
    </dialog>
  )
}
