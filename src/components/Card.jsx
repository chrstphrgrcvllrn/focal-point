import {
  CheckIcon,
  ArrowUturnLeftIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ClipboardDocumentIcon,
  ExclamationTriangleIcon,
  MinusIcon,
  PencilSquareIcon,
  PlusIcon,
  // SwatchIcon, // GRADIENT-OFF
  TableCellsIcon,
  ViewfinderCircleIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import AdFrame from './AdFrame.jsx'
import { CardCombination } from './Combination.jsx'
import CssCode from './CssCode.jsx'
import Picture from './Picture.jsx'
import Stage from './Stage.jsx'
import { describe, needsExtension } from '../lib/extension.js'
import { editedElements, reportingLabel } from '../lib/content.js'
import { markStyle } from '../lib/focal.js'
import { isNoImage } from '../lib/noimage.js'
// GRADIENT-OFF
// import { hasGradient, previewCss } from '../lib/gradient.js'
import { clampScale, toCss } from '../lib/position.js'

export default function Card({ onApprove, card, shade, step, showCss, template, guides, mark, showMark, onMark, onEdit, /* GRADIENT-OFF: onGradient, */ shading, onChange, onReset, onResetCell, onCopyCss, onCopyText, onViewInFeed, found, headings, focalColumn, choices, onChoose, onSlots, combo, onPick, uploads, needs }) {
  const { image, box, size, title, row, after, edited, extension, data, proposed } = card
  const label = `${title} ${size.label}`
  // The ad_platform that picks this banner's safe zone: the row's, else the size's.
  const adPlatform = data?.ad_platform || size.platform || 'Default'
  const from = data?.ad_platform ? 'from this row’s ad_platform' : 'this size’s default'

  const changed = editedElements(card, headings, focalColumn, after && toCss(after))

  // As Hoxton will name this banner; it takes the template's pattern and the row's naming cells.
  const reporting = template && data ? reportingLabel(template.config, data, size) : ''

  // `source` is the card whose values and image are drawn: this one, or its uploaded self.
  const preview = (position, source = card) =>
    template ? (
      <AdFrame
        template={template}
        data={source.data ?? source.content}
        platform={source.data?.ad_platform || size.platform || 'Default'}
        imageUrl={source.image?.url}
        guides={guides}
        uploads={uploads}
        size={size}
        position={position}
        // GRADIENT-OFF: css={shade ? previewCss(shade) : ''}
      />
    ) : (
      source.image && <Picture image={source.image} box={source.box} size={size} position={position} />
    )

  // Before is the banner as uploaded: no edited cells, tab values or position. Without a feed there
  // are only the field edits to leave out. A proposal is compared with the current banner instead.
  const earlier = proposed ? card : (card.uploaded ?? (data ? card : { ...card, content: undefined }))

  // What this banner is: its name, where it comes from and what Hoxton will call it.
  const heading = (
    <div className="card-info">
      <div className="set">{title}</div>
      <div className="card-tags">
        {row && <span>Row {row}</span>}
        <span>{size.label}</span>
        <span title={`ad_platform ${from}`}>Safe zone: <b>{adPlatform}</b></span>
      </div>
      {reporting && (
        <div className="reporting">
          <span className="reporting-title">Reporting label</span>
          <button type="button" title="Click to copy" aria-label={`Copy reporting label for ${label}`} onClick={() => onCopyText(reporting)}>
            {/* A {name} still to be filled in is yellow. */}
            <span>
              {reporting.split(/(\{[^{}]*\})/).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}
            </span>
            <ClipboardDocumentIcon className="icon small" />
          </button>
        </div>
      )}
    </div>
  )

  const editedList = () =>
    !proposed && changed.length > 0 && (
      <fieldset className="edited-list">
        <legend>Changes you made on this:</legend>
        {changed.map(({ id, name, value }) => (
          <span key={id ?? 'position'} className="edited-name" title={value === undefined ? name : `${name}: ${value || '(blank)'}`}>
            {name}
            {/* The dragged position has no cell, so it resets as the Reset button does. */}
            <button type="button" aria-label={`Reset ${name} for ${label}`} title={`Reset ${name}`}
              onClick={() => (id === undefined ? onReset() : onResetCell(id))}>
              <XMarkIcon className="icon" />
            </button>
          </span>
        ))}
      </fieldset>
    )

  // "One image per size": which of the added images this card shows. The size can be added again
  // for another image; each image is used once per size.
  const chooser = () => {
    if (!onChoose) return null
    const { slot, slots } = card
    const full = slots.includes('') || slots.length >= choices.length
    return (
      <div className="size-image">
        <label>
          Image for this size
          <select value={card.versionId ?? ''} onChange={(e) => onChoose(e.target.value)} aria-label={`Image for ${size.label}`}>
            <option value="">Choose an image…</option>
            {choices.map((choice) => (
              <option key={choice.id} value={choice.id} disabled={choice.id !== card.versionId && slots.includes(choice.id)}>
                {choice.name}
              </option>
            ))}
          </select>
        </label>
        <div className="size-image-tools">
          <button type="button" disabled={full} onClick={() => onSlots([...slots, ''])}
            title={full ? (slots.includes('') ? 'Choose an image on the empty card first' : 'Every added image is on this size') : undefined}>
            <PlusIcon className="icon small" />Same size, another image
          </button>
          {slots.length > 1 && (
            <button type="button" aria-label={`Remove this ${size.label} card`} title="Remove this card"
              onClick={() => onSlots(slots.filter((_, i) => i !== slot))}>
              <TrashIcon className="icon small" />
            </button>
          )}
        </div>
      </div>
    )
  }

  const combination = () =>
    combo && <CardCombination tabs={combo.tabs} picks={combo.picks} label={label} onPick={onPick} />

  // Logo, car or sticker files this row names that haven't been added, said as for the background.
  const needed = () => needs?.map((name) => <div key={name} className="bad">Add image: {name}</div>)

  const feedButton = () => (
    <button type="button" onClick={onViewInFeed} aria-label={`View ${label} in feed`}>
      <TableCellsIcon className="icon small" />View in feed
    </button>
  )

  const editButton = () => (
    <button type="button" onClick={onEdit} aria-label={`Edit ${label}`}>
      <PencilSquareIcon className="icon small" />Edit
    </button>
  )

  if (!image) {
    return (
      <div className={found ? 'row found' : 'row'} data-card={card.key}>
        <figure>
          <Stage size={size} shade={template ? undefined : shade}>{preview()}</Stage>
          {chooser()}
          {(onEdit || onViewInFeed) && (
            <div className="actions">
              {onEdit && editButton()}
              {onViewInFeed && feedButton()}
            </div>
          )}
          {combination()}
        </figure>
        <div className="info">
          {heading}
          {isNoImage(card.name)
            ? <div className="no-image">{card.name}: no background on purpose</div>
            : !onChoose && <div className="bad">{card.name ? `Add image: ${card.name}` : 'This row names no image'}</div>}
          {needed()}
          {editedList()}
        </div>
      </div>
    )
  }

  const nudge = (dx, dy) => onChange({ ...after, x: after.x + dx * step, y: after.y + dy * step })
  const zoom = (factor) => onChange({ ...after, scale: clampScale(after.scale * factor) })

  return (
    <div data-card={card.key}
      className={['row', found && 'found', proposed && 'proposed', shading && 'shading', needsExtension(extension) && 'short'].filter(Boolean).join(' ')}>
      <figure className="before">
        <figcaption>{proposed ? 'Current' : 'Before'}</figcaption>
        <Stage size={size} position={earlier.before} shade={template ? undefined : shade}>{preview(earlier.before, earlier)}</Stage>
      </figure>
      <figure>
        <figcaption>{proposed ? 'Proposed' : 'After'}</figcaption>
        <Stage size={size} position={after} step={step} onChange={onChange} shade={template ? undefined : shade}>
          {preview(after)}
          {mark && showMark && (
            <div
              className={mark.w ? 'mark' : 'mark point'}
              style={markStyle(image, box, size, mark, after)}
            />
          )}
        </Stage>
        {chooser()}
        {/* Everything that moves or scales the image, boxed so it reads as one control. */}
        <fieldset className="adjust">
          <legend>Adjust image</legend>
          <div className="pad" role="group" aria-label={`Move ${label}`}>
            <button type="button" aria-label="Left" onClick={() => nudge(-1, 0)}><ChevronLeftIcon className="icon small" /></button>
            <button type="button" aria-label="Up" onClick={() => nudge(0, -1)}><ChevronUpIcon className="icon small" /></button>
            <button type="button" aria-label="Down" onClick={() => nudge(0, 1)}><ChevronDownIcon className="icon small" /></button>
            <button type="button" aria-label="Right" onClick={() => nudge(1, 0)}><ChevronRightIcon className="icon small" /></button>
            <button type="button" aria-label="Smaller" onClick={() => zoom(0.99)}><MinusIcon className="icon small" /></button>
            <button type="button" aria-label="Bigger" onClick={() => zoom(1.01)}><PlusIcon className="icon small" /></button>
            <button type="button" disabled={!edited && !proposed} onClick={onReset}>
              <ArrowUturnLeftIcon className="icon small" />{proposed ? 'Keep current' : 'Reset'}
            </button>
          </div>
          <input
            type="range"
            aria-label={`Scale ${label}`}
            min={Math.log(0.05)}
            max={Math.log(8)}
            step="0.002"
            value={Math.log(after.scale)}
            onChange={(e) => onChange({ ...after, scale: clampScale(Math.exp(Number(e.target.value))) })}
          />
        </fieldset>
        {(onApprove || onMark || onEdit || onViewInFeed /* GRADIENT-OFF: || onGradient */) && (
          <div className="actions">
            {onApprove && (
              <button type="button" onClick={onApprove} aria-label={`Approve ${label}`}>
                <CheckIcon className="icon small" />Approve
              </button>
            )}
            {onEdit && editButton()}
            {onViewInFeed && feedButton()}
            {/* GRADIENT-OFF
            {onGradient && (
              <button type="button" onClick={onGradient} aria-label={`Gradient for ${label}`}
                className={hasGradient(shade) ? 'on' : undefined}>
                <SwatchIcon className="icon small" />Gradient
              </button>
            )}
            */}
            {onMark && (
              <button type="button" onClick={onMark} aria-label={`${mark ? 'Change' : 'Mark'} car box or point for ${label}`}
                title={mark ? 'Change car box / point' : 'Mark car box / point'}>
                <ViewfinderCircleIcon className="icon small" />
              </button>
            )}
          </div>
        )}
        {combination()}
      </figure>
      <div className="info">
        {heading}
        {proposed && <span className="edited"> proposed, not applied</span>}
        {needed()}
        {editedList()}
        {/* Nothing is said when the image is enough; the red wash marks the ones that aren't. */}
        {needsExtension(extension) && (
          <div className="extend-note">
            <ExclamationTriangleIcon className="icon" />
            <span>Needs extension (image px): {describe(extension)}</span>
          </div>
        )}
        {card.stretch > 1.02 && <div className="edited">Stretched {card.stretch.toFixed(2)}×</div>}
        {showCss && <CssCode css={toCss(after)} label={label} onCopy={onCopyCss} />}
      </div>
    </div>
  )
}
