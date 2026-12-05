import {
  ArrowDownTrayIcon,
  ClipboardDocumentIcon,
  EllipsisHorizontalIcon,
  TrashIcon,
  ViewfinderCircleIcon,
} from '@heroicons/react/24/outline'
import { useId } from 'react'
import Menu from './Menu.jsx'
import { combine, describe, extendedSize, needsExtension, prompt } from '../lib/extension.js'
import { downloadPadded } from '../lib/images.js'

// One image in the Images menu: tick to show its previews; its verdict across the sizes in the set.
export default function Summary({ version, image, cards, noSizes, selected, onToggle, onOnly, onMark, onRemove, onMessage, onCopy, paths }) {
  const id = useId()
  const total = combine(cards.map((c) => c.extension))
  const short = cards.filter((c) => needsExtension(c.extension))
  const stretched = Math.max(1, ...cards.map((c) => c.stretch))
  const target = extendedSize(image, total)
  const detail = short.length ? `${describe(total)}. New image size: ${target.width}x${target.height}` : ''

  return (
    <li className={selected ? 'image' : 'image off'}>
      <label className="file-row" title={version.name}>
        <input id={id} type="checkbox" checked={selected} onChange={onToggle} aria-label={`Previews of ${version.name}`} />
        <span className="thumb"><img src={image.url} alt="" /></span>
      </label>
      {/* The paths are buttons, so they sit beside the labels rather than inside one. */}
      <div className="file-text">
        <label htmlFor={id} className="file-text">
          <span className="file-name">{version.name}</span>
          {selected && <span className="file-meta">{cards.length} shown</span>}
          <span className="badges">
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
          </span>
        </label>
        {paths}
      </div>
      <button type="button" className="only" aria-label={`Only ${version.name}`} title="Show only this image"
        onClick={(e) => { e.stopPropagation(); onOnly() }}>
        Only
      </button>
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
