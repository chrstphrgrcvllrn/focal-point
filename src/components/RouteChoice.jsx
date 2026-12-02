import { ROUTES } from '../lib/routes.js'

// The first question on the start page. Nothing is pre-selected.
export default function RouteChoice({ value, onChoose }) {
  return (
    <div className="routes" role="group" aria-label="Routes">
      {ROUTES.map((route, i) => (
        <button key={route.id} type="button" aria-pressed={value === route.id} onClick={() => onChoose(route)}>
          <b>{i + 1}</b>
          <strong>{route.title}</strong>
          <span>{route.files}</span>
        </button>
      ))}
    </div>
  )
}
