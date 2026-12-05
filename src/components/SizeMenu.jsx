import { sizeGroups } from '../data/presets.js'
import Menu from './Menu.jsx'

// Which sizes to preview, under their platforms. Ticking a platform ticks all its sizes. `counts`
// is the previews per size id. With a feed, `others` counts the ticked sizes' rows that are named
// for another platform, shown only when asked.
export default function SizeMenu({ sizes, chosen, counts, onTick, others, withOthers, onWithOthers, onMore }) {
  const groups = sizeGroups(sizes)
  // Each ticked platform by name; one only partly ticked says which size, or how many.
  const label = groups.flatMap(({ platform, items }) => {
    const on = items.filter((item) => chosen.has(item.id))
    if (!on.length) return []
    if (on.length === items.length) return [platform]
    return [on.length === 1 ? `${platform} ${on[0].text.split(' · ')[0]}` : `${platform} (${on.length} of ${items.length})`]
  }).join(', ') || 'none'
  const all = (on) => (event) => {
    event.stopPropagation() // the menu stays open
    onTick(groups.flatMap((g) => g.items.map((item) => item.id)), on)
  }

  return (
    <Menu align="left" label={<span><span className="pill-name">Sizes:</span> {label}</span>}>
      {/* Only a feed gets the include box, so it also says where the sizes came from. */}
      {onWithOthers && <p className="menu-note">Sizes shown are from your feed.</p>}
      <div className="select-all">
        <button type="button" onClick={all(true)}>All</button>
        <button type="button" onClick={all(false)}>None</button>
      </div>
      {onMore && (
        <button type="button" className="menu-item" onClick={(e) => {
          e.currentTarget.closest('details').open = false
          onMore()
        }}>
          Display and custom sizes…
        </button>
      )}
      {groups.map(({ platform, items }) => {
        const count = items.filter((item) => chosen.has(item.id)).length
        return (
          <fieldset key={platform}>
            <label className="check platform-name">
              <input type="checkbox" checked={count === items.length}
                ref={(box) => { if (box) box.indeterminate = count > 0 && count < items.length }}
                onChange={() => onTick(items.map((item) => item.id), count < items.length)} />
              {platform}
            </label>
            {items.map((item) => (
              <label key={item.id} className="check platform-size">
                <input type="checkbox" checked={chosen.has(item.id)} onChange={(e) => onTick([item.id], e.target.checked)} />
                {item.text} ({counts[item.id] ?? 0})
              </label>
            ))}
          </fieldset>
        )
      })}
      {!groups.length && <p className="menu-note">Add images first.</p>}
      {onWithOthers && (
        <fieldset>
          <label className="check">
            <input type="checkbox" checked={withOthers} onChange={(e) => onWithOthers(e.target.checked)} />
            Include rows at another platform’s size ({others})
          </label>
        </fieldset>
      )}
    </Menu>
  )
}
