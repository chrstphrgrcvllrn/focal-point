// The "in progress" mark: a turning globe of dots, and (as a badge) a light sweeping its words.
const ROWS = [[-60, 6], [-30, 10], [0, 12], [30, 10], [60, 6]] // latitude, dots around it
const DOTS = ROWS.flatMap(([lat, count]) =>
  Array.from({ length: count }, (_, i) => [lat, (360 / count) * i]))

export function DotGlobe() {
  return (
    <span className="dot-globe" aria-hidden="true">
      <span>
        {DOTS.map(([lat, lon]) => (
          <i key={`${lat} ${lon}`} style={{ transform: `rotateY(${lon}deg) rotateX(${lat}deg) translateZ(var(--r))` }} />
        ))}
      </span>
    </span>
  )
}

export default function WorkingBadge({ children }) {
  return (
    <span className="working">
      <DotGlobe />
      <span className="working-text">{children}</span>
    </span>
  )
}
