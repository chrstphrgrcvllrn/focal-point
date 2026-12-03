// Each version beside the one before it. A picture opens at full size in a new tab.
export default function BeforeAfter({ steps, images }) {
  const side = (label, step, number) => {
    const image = images[step.imageId]
    return (
      <figure>
        <figcaption><b>{label}</b> · Version {number} · {step.name}{image && ` · ${image.width}×${image.height}`}</figcaption>
        {image
          ? <a href={image.url} target="_blank" rel="noreferrer"><img src={image.url} alt={`${label}: version ${number}`} /></a>
          : <p>This version could not be read.</p>}
      </figure>
    )
  }

  return (
    <details className="before-after" open>
      <summary>Before and after ({steps.length - 1})</summary>
      {steps.slice(1).map((step, i) => (
        <div key={step.imageId} className="pair">
          {side('Before', steps[i], i + 1)}
          {side('After', step, i + 2)}
        </div>
      ))}
    </details>
  )
}
