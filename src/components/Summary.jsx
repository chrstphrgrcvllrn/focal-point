import {
  ArrowDownTrayIcon,
  CheckCircleIcon,
  ClipboardDocumentIcon,
  EllipsisHorizontalIcon,
  TrashIcon,
  ViewfinderCircleIcon,
} from '@heroicons/react/24/outline'
import Menu from './Menu.jsx'
import { combine, describe, extendedSize, needsExtension, prompt } from '../lib/extension.js'
import { downloadPadded } from '../lib/images.js'
import { shortName } from '../lib/names.js'

// One image: its thumbnail and verdict across the sizes in the set. Clicking it filters to it.
export default function Summary({ version, image, cards, noSizes, selected, toggle, onShowOnly, onMark, onRemove, onMessage, onCopy }) {
  const total = combine(cards.map((c) => c.extension))
  const short = cards.filter((c) => needsExtension(c.extension))
  const stretched = Math.max(1, ...cards.map((c) => c.stretch))
  const target = extendedSize(image, total)
  const detail = short.length ? `${describe(total)}. New image size: ${target.width}x${target.height}` : ''

  // `toggle`: the card ticks its own image on and off, instead of showing only that one.
  const off = toggle && !selected
  const action = toggle ? `Click to ${selected ? 'hide' : 'show'} this image` : selected ? 'Click to show all images' : 'Click to show only this image'
  const name = toggle ? `Previews of ${version.name}` : selected ? 'Show all images' : `Show only ${version.name}`

  return (
    <li className={[selected && 'selected', off && 'off'].filter(Boolean).join(' ') || undefined}>
      <button type="button" className="file-pick" aria-pressed={selected} onClick={onShowOnly}
        aria-label={name} title={`${version.name}\n${action}`} />
      {toggle && selected && <CheckCircleIcon className="file-tick" />}
      <img src={image.url} alt="" />
      <div className="file-name">{shortName(version.name)}</div>
      <div className="file-meta">
        {image.width}×{image.height} · {off ? 'hidden' : `${cards.length} shown`}
      </div>
      <div className="badges">
        {!cards.length ? (
          <span className="status-badge">{noSizes ? 'Choose sizes' : 'Not used'}</span>
        ) : short.length ? (
          <span className="status-badge short" title={detail}>Extend {short.length} of {cards.length}</span>
        ) : (
          <span className="status-badge ok">Enough</span>
        )}
        {stretched > 1.02 && (
          <span className="status-badge warn" title="Shown larger than its real pixels on some sizes">
            Stretched {stretched.toFixed(2)}×
          </span>
        )}
      </div>
      <Menu ariaLabel={`Actions for ${version.name}`} className="file-more" align="card"
        label={<EllipsisHorizontalIcon className="icon" />}>
        {detail && <p className="menu-note">Needs {detail}</p>}
        <button type="button" className="menu-item" disabled={!cards.length} onClick={onMark}>
          <ViewfinderCircleIcon className="icon small" />Mark car / focal point
        </button>
        {short.length > 0 && (
          <>
            <button type="button" className="menu-item" onClick={() => onCopy(prompt(image, total), 'AI extend prompt copied to clipboard.')}>
              <ClipboardDocumentIcon className="icon small" />Copy AI prompt
            </button>
            <button type="button" className="menu-item"
              onClick={() => downloadPadded(image, total).catch((e) => onMessage(e.message))}>
              <ArrowDownTrayIcon className="icon small" />Download PNG to extend
            </button>
          </>
        )}
        <button type="button" className="menu-item danger" onClick={onRemove}>
          <TrashIcon className="icon small" />Remove
        </button>
      </Menu>
    </li>
  )
}
