import Menu from './Menu.jsx'

// Narrow to funnel stages (See, Think, Do) or one numbered group of a stage. Nothing ticked shows
// everything. `groups` comes from stageGroups, so only what the feed has is listed.
export default function StageMenu({ groups, chosen, onChange }) {
  if (!groups.length) return null
  const set = (keys, on) => onChange(on ? [...new Set([...chosen, ...keys])] : chosen.filter((key) => !keys.includes(key)))
  // The stages showing, by name: all of them while nothing is ticked. A stage only partly ticked
  // names its numbers: "See, Think 2".
  const label = groups.flatMap(({ stage, items }) => {
    const on = items.filter((item) => chosen.includes(item.key))
    if (!chosen.length || on.length === items.length) return [stage]
    return on.map((item) => item.label)
  }).join(', ')

  return (
    <Menu align="left" label={<span><span className="pill-name">Stage:</span> {label}</span>}>
      {groups.map(({ stage, items }) => {
        const keys = items.map((item) => item.key)
        const count = keys.filter((key) => chosen.includes(key)).length
        return (
          <fieldset key={stage}>
            <label className="check platform-name">
              <input type="checkbox" checked={count === keys.length}
                ref={(box) => { if (box) box.indeterminate = count > 0 && count < keys.length }}
                onChange={() => set(keys, count < keys.length)} />
              {stage}
            </label>
            {items.map((item) => (
              <label key={item.key} className="check platform-size">
                <input type="checkbox" checked={chosen.includes(item.key)} onChange={(e) => set([item.key], e.target.checked)} />
                {item.label} ({item.count})
              </label>
            ))}
          </fieldset>
        )
      })}
      {chosen.length > 0 && (
        <button type="button" className="menu-item" onClick={() => onChange([])}>Show all</button>
      )}
    </Menu>
  )
}
