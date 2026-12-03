import { STAGES, finalStep } from '../lib/croppingSteps.js'

// Every version of one design in order, each under its stage. A picture opens at full size.
export default function BeforeAfter({ steps, images, onName }) {
  const used = finalStep(steps)
  return (
    <ol className="stages">
      {steps.map((step, i) => {
        const image = images[step.imageId]
        return (
          <li key={step.imageId}>
            {/* Saved on leaving the box, so half-typed names change nothing. */}
            <input list="cropping-stages" defaultValue={step.stage ?? ''} placeholder="Name this stage"
              aria-label={`Stage of version ${i + 1}`} onBlur={(e) => onName(i, e.target.value.trim())}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
            <p>
              Version {i + 1} · {step.name}{image && ` · ${image.width}×${image.height}`}
              {step === used && <span className="status-badge ok">Used on Sizes</span>}
            </p>
            {image
              ? <a href={image.url} target="_blank" rel="noreferrer"><img src={image.url} alt={step.stage || `Version ${i + 1}`} /></a>
              : <p>This version could not be read.</p>}
          </li>
        )
      })}
      <datalist id="cropping-stages">
        {STAGES.map((stage) => <option key={stage} value={stage} />)}
      </datalist>
    </ol>
  )
}
