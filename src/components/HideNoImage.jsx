import { EyeSlashIcon } from '@heroicons/react/24/outline'
import Menu from './Menu.jsx'

// Hide whatever uses noimage.png in the ticked image elements. `options` are {name, count},
// `chosen` the ticked names.
export default function HideNoImage({ options, chosen, onChange }) {
  const ticked = options.filter((option) => chosen.includes(option.name) && option.count > 0)
  return (
    <Menu align="left" label={<><EyeSlashIcon className="icon small" />Hide{ticked.length > 0 && <span className="badge">{ticked.length}</span>}</>}>
      <fieldset>
        <legend>Hide</legend>
        {options.map(({ name, count }) => (
          <label key={name} className="check">
            <input type="checkbox" checked={chosen.includes(name)} disabled={!count && !chosen.includes(name)}
              onChange={(e) => onChange(e.target.checked ? [...chosen, name] : chosen.filter((n) => n !== name))} />
            <span><b>{name}</b> that uses noimage ({count})</span>
          </label>
        ))}
      </fieldset>
    </Menu>
  )
}
