import { PLATFORMS, platformKeys } from '../lib/platforms.js'
import Menu from './Menu.jsx'

// Narrow the Feed table to platforms' sizes. Nothing ticked shows everything. `counts` is the number
// of rows for each "Platform:size" key; `onChange` gets the new keys and the ones just ticked.
export default function PlatformMenu({ chosen, counts, onChange }) {
  const set = (keys, on) =>
    onChange(on ? [...new Set([...chosen, ...keys])] : chosen.filter((key) => !keys.includes(key)), on ? keys : [])
  const whole = Object.keys(PLATFORMS).filter((p) => platformKeys(p).every((key) => chosen.includes(key)))
  const partly = Object.keys(PLATFORMS).filter((p) => platformKeys(p).some((key) => chosen.includes(key)))
  const label = !partly.length ? 'All' : partly.length === whole.length ? whole.join(', ') : `${chosen.length} sizes`

  return (
    <Menu align="left" label={<>Platform: {label}</>}>
      {Object.entries(PLATFORMS).map(([platform, sizes]) => {
        const keys = platformKeys(platform)
        const count = keys.filter((key) => chosen.includes(key)).length
        return (
          <fieldset key={platform}>
            <label className="check platform-name">
              <input type="checkbox" checked={count === keys.length}
                ref={(box) => { if (box) box.indeterminate = count > 0 && count < keys.length }}
                onChange={() => set(keys, count < keys.length)} />
              {platform}
            </label>
            {sizes.map(([ratio, size]) => (
              <label key={size} className="check platform-size">
                <input type="checkbox" checked={chosen.includes(`${platform}:${size}`)}
                  onChange={(e) => set([`${platform}:${size}`], e.target.checked)} />
                {ratio} - {size.replace('x', ' x ')} ({counts[`${platform}:${size}`] ?? 0})
              </label>
            ))}
          </fieldset>
        )
      })}
      {chosen.length > 0 && (
        <button type="button" className="menu-item" onClick={() => onChange([], [])}>Show all</button>
      )}
    </Menu>
  )
}
