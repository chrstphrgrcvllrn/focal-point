const HEIGHTS = [['compact', 'Compact'], ['', 'Default'], ['tall', 'Tall']]

export default function RowHeight({ value, onChange }) {
  return (
    <div className="zoom" role="group" aria-label="Row height">
      {HEIGHTS.map(([height, label]) => (
        <button key={label} type="button" aria-pressed={value === height} onClick={() => onChange(height)}>
          {label}
        </button>
      ))}
    </div>
  )
}
