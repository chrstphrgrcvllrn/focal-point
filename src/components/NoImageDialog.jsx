import { useEffect, useRef, useState } from 'react'
import { NO_IMAGE, PLATFORM_SIZES, isNoImage, needsNoImage } from '../lib/noimage.js'

// LinkedIn first, then Meta, as the sheet is usually worked through.
const PLATFORMS = ['LinkedIn', 'Meta', 'Pinterest']

// Choose which off-size rows get noimage.png: one platform at a time, listed by size.
// Nothing is ticked until the user ticks it. `rows` are all the off-size rows, `elements` the
// sheet's image columns.
// `path` is what gets written, kept for next time through `onPath`.
export default function NoImageDialog({ rows: offSize, elements, path, onPath, onApply, onClose }) {
  const [names, setNames] = useState([]) // the image elements to write
  // Rows with the chosen elements already set are done; until one is chosen, every row is listed.
  const rows = names.length ? offSize.filter((row) => needsNoImage(row.data, names)) : offSize
  const value = path.trim()
  const valid = isNoImage(value)
  const dialog = useRef(null)
  const [platform, setPlatform] = useState(() => PLATFORMS.find((p) => rows.some((r) => r.platform === p)))
  const [ticked, setTicked] = useState(() => new Set())

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  const mine = rows.filter((row) => row.platform === platform)
  const sizes = [...Map.groupBy(mine, (row) => `${row.width}x${row.height}`)].sort(([a], [b]) => parseInt(a) - parseInt(b) || a.localeCompare(b))
  const chosen = rows.filter((row) => ticked.has(row.key))
  const hasImage = (row) => names.some((name) => row.data[name] && !isNoImage(row.data[name]))
  const replaced = chosen.filter(hasImage).length

  const tick = (list, on) =>
    setTicked((last) => {
      const next = new Set(last)
      for (const row of list) {
        if (on) next.add(row.key)
        else next.delete(row.key)
      }
      return next
    })
  // A checkbox for several rows: part-ticked shows a dash.
  const all = (list, label) => {
    const count = list.filter((row) => ticked.has(row.key)).length
    return (
      <label className="check">
        <input type="checkbox" checked={count > 0 && count === list.length}
          ref={(box) => { if (box) box.indeterminate = count > 0 && count < list.length }}
          onChange={() => tick(list, count < list.length)} />
        {label}
      </label>
    )
  }

  return (
    <dialog ref={dialog} className="noimage" aria-label={`Set ${NO_IMAGE}`}
      onCancel={(e) => { e.preventDefault(); onClose() }}>
      <header>
        <strong>Set {NO_IMAGE}</strong>
        <label className="noimage-path">
          Hoxton path of {NO_IMAGE}
          <input type="text" value={path} spellCheck="false" placeholder=":hoxton/…/noimage.png"
            aria-invalid={Boolean(value) && !valid} onChange={(e) => onPath(e.target.value)} />
        </label>
        {value && !valid && <p className="bad">The path should end with the file name, such as /{NO_IMAGE}.</p>}
        <fieldset className="noimage-elements">
          <legend>Image elements to set</legend>
          {elements.map(({ name }) => (
            <label key={name}>
              <input type="checkbox" checked={names.includes(name)}
                onChange={(e) => setNames((last) => (e.target.checked ? [...last, name] : last.filter((n) => n !== name)))} />
              {name}
            </label>
          ))}
        </fieldset>
        <div className="zoom" role="group" aria-label="Platform">
          {PLATFORMS.map((name) => (
            <button key={name} type="button" aria-pressed={platform === name} onClick={() => setPlatform(name)}>
              {name} ({rows.filter((row) => row.platform === name).length})
            </button>
          ))}
        </div>
        <p>{platform} rows in sizes that aren’t {platform}’s ({PLATFORM_SIZES[platform].join(', ')}).</p>
      </header>
      <div className="noimage-list">
        {!mine.length && <p>No {platform} rows left to set.</p>}
        {mine.length > 0 && <div className="noimage-all">{all(mine, `Select all ${platform} (${mine.length})`)}</div>}
        {sizes.map(([size, list]) => (
          <section key={size}>
            <h3>{all(list, `${size} (${list.length})`)}</h3>
            {list.map((row) => (
              <label key={row.key} className="check noimage-row">
                <input type="checkbox" checked={ticked.has(row.key)} onChange={(e) => tick([row], e.target.checked)} />
                <b>Row {row.n}</b>
                <span>{row.data.name || row.data.naming_adVersion}</span>
                {hasImage(row) && <em>has an image</em>}
              </label>
            ))}
          </section>
        ))}
      </div>
      <footer>
        {replaced > 0 && <span className="bad">{replaced} ticked rows have an image, which will be replaced.</span>}
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
        {chosen.length > 0 && (!valid || !names.length) && (
          <span className="noimage-need">{!names.length ? 'Tick an image element to continue.' : 'Enter the path to continue.'}</span>
        )}
        <button type="button" className="btn btn-primary" disabled={!chosen.length || !valid || !names.length}
          onClick={() => onApply(chosen, elements.filter((element) => names.includes(element.name)).map((element) => element.column), value)}>
          Set on {chosen.length} rows
        </button>
      </footer>
    </dialog>
  )
}
