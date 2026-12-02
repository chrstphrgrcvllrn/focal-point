import {
  ArrowUturnLeftIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  MinusIcon,
  PencilSquareIcon,
  PlusIcon,
  SwatchIcon,
  ViewfinderCircleIcon,
} from '@heroicons/react/24/outline'
import AdFrame from './AdFrame.jsx'
import Picture from './Picture.jsx'
import Stage from './Stage.jsx'
import { describe, needsExtension } from '../lib/extension.js'
import { markStyle } from '../lib/focal.js'
import { hasGradient, previewCss } from '../lib/gradient.js'
import { clampScale, toCss } from '../lib/position.js'

export default function Card({ card, shade, step, showCss, template, platform, guides, mark, showMark, onMark, onEdit, onGradient, shading, onChange, onReset }) {
  const { image, box, size, title, row, before, after, edited, extension, data, content: fields, proposed } = card
  const label = `${title} ${size.label}`

  // With a template, its own safe-zone guide replaces the app's red shading.
  const stageSize = template ? { ...size, zone: undefined } : size
  const preview = (position) =>
    template ? (
      <AdFrame
        template={template}
        data={data ?? fields}
        platform={platform || data?.ad_platform || size.platform || 'Default'}
        imageUrl={image?.url}
        guides={guides}
        size={size}
        position={position}
        css={shade ? previewCss(shade) : ''}
      />
    ) : (
      image && <Picture image={image} box={box} size={size} position={position} />
    )

  const heading = (
    <>
      <div className="set">{title}</div>
      <b>
        {row ? `Row ${row} · ` : ''}
        {size.label}
      </b>
    </>
  )

  const editButton = () => (
    <button type="button" className="main" onClick={onEdit} aria-label={`Edit ${label}`}>
      <PencilSquareIcon className="icon small" />Edit
    </button>
  )

  if (!image) {
    return (
      <div className="row">
        <figure>
          <Stage size={stageSize} shade={template ? undefined : shade}>{preview()}</Stage>
          {onEdit && <div className="actions">{editButton()}</div>}
        </figure>
        <div className="info">
          {heading}
          <div className="bad">{card.name ? `Add image: ${card.name}` : 'This row names no image'}</div>
        </div>
      </div>
    )
  }

  const nudge = (dx, dy) => onChange({ ...after, x: after.x + dx * step, y: after.y + dy * step })
  const zoom = (factor) => onChange({ ...after, scale: clampScale(after.scale * factor) })

  return (
    <div className={['row', proposed && 'proposed', shading && 'shading', needsExtension(extension) && 'short'].filter(Boolean).join(' ')}>
      <figure className="before">
        <figcaption>{proposed ? 'Current' : 'Before'}</figcaption>
        <Stage size={stageSize} position={before} shade={template ? undefined : shade}>{preview(before)}</Stage>
      </figure>
      <figure>
        <figcaption>{proposed ? 'Proposed' : 'After'}</figcaption>
        <Stage size={stageSize} position={after} step={step} onChange={onChange} shade={template ? undefined : shade}>
          {preview(after)}
          {mark && showMark && (
            <div
              className={mark.w ? 'mark' : 'mark point'}
              style={markStyle(image, box, size, mark, after)}
            />
          )}
        </Stage>
        {(onMark || onEdit || onGradient) && (
          <div className="actions">
            {onEdit && editButton()}
            {onGradient && (
              <button type="button" onClick={onGradient} aria-label={`Gradient for ${label}`}
                className={hasGradient(shade) ? 'on' : undefined}>
                <SwatchIcon className="icon small" />Gradient
              </button>
            )}
            {onMark && (
              <button type="button" onClick={onMark}>
                <ViewfinderCircleIcon className="icon small" />
                {mark ? 'Change car box / point' : 'Mark car box / point'}
              </button>
            )}
          </div>
        )}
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
      </figure>
      <div className="info">
        {heading}
        {proposed ? <span className="edited"> proposed, not applied</span> : (edited || fields) && <span className="edited"> edited</span>}
        {needsExtension(extension) ? (
          <div className="bad">Needs extension (image px): {describe(extension)}</div>
        ) : (
          <div className="good">Image is enough</div>
        )}
        {card.stretch > 1.02 && <div className="edited">Stretched {card.stretch.toFixed(2)}×</div>}
        {showCss && <pre>{toCss(after)}</pre>}
      </div>
    </div>
  )
}
