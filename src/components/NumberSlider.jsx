import { clamp } from '../lib/gradient.js'

export default function NumberSlider({ label, text = label, value, min, max, step, onChange }) {
  const set = (event) => {
    if (event.target.value !== '') onChange(clamp(Number(event.target.value), min, max))
  }
  return (
    <div className="num">
      <span>{text}</span>
      <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={set} />
      <input type="number" aria-label={`${label} value`} min={min} max={max} step={step} value={value} onChange={set} />
    </div>
  )
}
