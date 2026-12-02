import { ArrowUturnLeftIcon, ClipboardDocumentIcon, PlusIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { useEffect, useState } from 'react'
import GradientTrack from './GradientTrack.jsx'
import NumberSlider from './NumberSlider.jsx'
import { GRADIENT_PRESETS } from '../data/gradientPresets.js'
import { clamp, DIRECTIONS, EMPTY, gradientCss, newLayer, parseCss } from '../lib/gradient.js'

// One banner's gradient. Not modal: the banner behind it is the stage.
export default function GradientDrawer({
  title, own, initial, others, red, onRed, onChange, onApplyOthers, onRemove, onClose, onMessage,
}) {
  const setting = own ?? initial ?? EMPTY
  const [tab, setTab] = useState(() => (setting.before && !setting.after ? 'before' : 'after'))
  const [selected, setSelected] = useState(0)
  const [together, setTogether] = useState(false)
  const [draft, setDraft] = useState(null) // CSS being typed or pasted
  const layer = setting[tab]
  const css = gradientCss(setting)

  useEffect(() => {
    const close = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [onClose])

  const set = (change) => onChange({ ...setting, ...change })
  const setLayer = (change) => set({ [tab]: { ...layer, ...change } })
  const setStop = (index, change) =>
    setLayer({ stops: layer.stops.map((stop, i) => (i === index ? { ...stop, ...change } : stop)) })
  const move = (index, pos) => {
    if (!together) {
      setStop(index, { pos })
      return
    }
    const positions = layer.stops.map((stop) => stop.pos)
    const by = clamp(pos - positions[index], -Math.min(...positions), 100 - Math.max(...positions))
    setLayer({ stops: layer.stops.map((stop) => ({ ...stop, pos: Math.round((stop.pos + by) * 10) / 10 })) })
  }
  const addStop = (pos) => {
    const nearest = layer.stops.reduce((a, b) => (Math.abs(b.pos - pos) < Math.abs(a.pos - pos) ? b : a))
    setSelected(layer.stops.length)
    setLayer({ stops: [...layer.stops, { ...nearest, pos }] })
  }
  const removeStop = (index) => {
    setSelected(0)
    setLayer({ stops: layer.stops.filter((_, i) => i !== index) })
  }

  const importCss = (text) => {
    setDraft(text)
    const found = parseCss(text)
    if (found) onChange(found)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(css)
      onMessage('Copied the gradient CSS.')
    } catch {
      onMessage('The browser blocked clipboard access.')
    }
  }

  return (
    <aside className="drawer" aria-label="Gradient">
      <header>
        <div>
          <strong>Gradient</strong>
          <div className="drawer-title">{title}</div>
        </div>
        <button type="button" className="ghost" aria-label="Close gradient" onClick={onClose}>
          <XMarkIcon className="icon" />
        </button>
      </header>

      <div className="drawer-body">
        <section>
          <h3>Presets</h3>
          <div className="chips">
            {GRADIENT_PRESETS.map((preset) => (
              <button key={preset.name} type="button" onClick={() => { setSelected(0); onChange(parseCss(preset.css)) }}>
                {preset.name}
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="seg" role="group" aria-label="Layer being edited">
            {['after', 'before'].map((name) => (
              <button key={name} type="button" aria-pressed={tab === name}
                onClick={() => { setTab(name); setSelected(0) }}>
                ::{name}{setting[name] ? ' ●' : ''}
              </button>
            ))}
          </div>
          {!layer ? (
            <button type="button" className="wide" onClick={() => set({ [tab]: newLayer(tab === 'after' ? 0 : 180) })}>
              <PlusIcon className="icon small" />Add ::{tab} gradient
            </button>
          ) : (
            <>
              <GradientTrack layer={layer} setting={setting} selected={selected}
                onSelect={setSelected} onAdd={addStop} onMove={move} />
              <div className="inline">
                <label><input type="checkbox" checked={together} onChange={(e) => setTogether(e.target.checked)} />Move together</label>
                <label><input type="checkbox" checked={red} onChange={(e) => onRed(e.target.checked)} />Preview in red</label>
              </div>
              <button type="button" className="link" onClick={() => { setSelected(0); set({ [tab]: null }) }}>
                Remove ::{tab}
              </button>
            </>
          )}
        </section>

        {layer && (
          <>
            <section>
              <h3>Direction</h3>
              <NumberSlider label="Angle" value={layer.angle} min={0} max={360} step={1}
                onChange={(angle) => setLayer({ angle })} />
              <div className="chips">
                {DIRECTIONS.map(([label, angle]) => (
                  <button key={label} type="button" aria-pressed={layer.angle === angle} onClick={() => setLayer({ angle })}>
                    {label}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <h3>
                Stops
                <button type="button" className="link" onClick={() => addStop(Math.min(100, Math.max(...layer.stops.map((s) => s.pos)) + 10))}>
                  Add stop
                </button>
              </h3>
              {layer.stops.map((stop, i) => (
                <div key={i} className={i === selected ? 'stop selected' : 'stop'}
                  onPointerDown={() => setSelected(i)} onFocus={() => setSelected(i)}>
                  <div className="stop-head">
                    <input type="color" aria-label={`Stop ${i + 1} colour`} value={stop.hex}
                      onChange={(e) => setStop(i, { hex: e.target.value })} />
                    <strong>Stop {i + 1}</strong>
                    <button type="button" className="link" title="Give every stop in this layer this colour"
                      onClick={() => setLayer({ stops: layer.stops.map((s) => ({ ...s, hex: stop.hex })) })}>
                      Colour all
                    </button>
                    <button type="button" className="ghost" aria-label={`Remove stop ${i + 1}`}
                      disabled={layer.stops.length <= 2} onClick={() => removeStop(i)}>
                      <XMarkIcon className="icon small" />
                    </button>
                  </div>
                  <NumberSlider label={`Stop ${i + 1} position`} text="Position" value={stop.pos} min={0} max={100} step={0.1}
                    onChange={(pos) => move(i, pos)} />
                  <NumberSlider label={`Stop ${i + 1} opacity`} text="Opacity" value={stop.k} min={0} max={1} step={0.01}
                    onChange={(k) => setStop(i, { k })} />
                </div>
              ))}
            </section>

            <section>
              <h3>Container</h3>
              <label className="inline">
                <input type="checkbox" checked={setting.useVar} onChange={(e) => set({ useVar: e.target.checked })} />
                Scale opacity with --image-overlay
              </label>
              {setting.useVar && (
                <NumberSlider label="--image-overlay" text="Overlay" value={setting.overlay} min={0} max={1} step={0.01}
                  onChange={(overlay) => set({ overlay })} />
              )}
              <NumberSlider label={`Edge fade % (::${tab})`} text="Edge fade %" value={layer.fade} min={0} max={50} step={1}
                onChange={(fade) => setLayer({ fade })} />
            </section>
          </>
        )}

        <section>
          <h3>CSS</h3>
          <textarea className="code" aria-label="Gradient CSS: edit or paste to import" spellCheck="false" rows={10}
            value={draft ?? css} placeholder="Paste gradient CSS here"
            onChange={(e) => importCss(e.target.value)} onBlur={() => setDraft(null)} />
          {draft && !parseCss(draft) && <p className="bad">No linear-gradient on ::before or ::after found yet.</p>}
        </section>
      </div>

      <footer>
        <button type="button" className="primary" disabled={!own || !others} onClick={onApplyOthers}>
          Apply to {others} other banners with this image
        </button>
        <button type="button" disabled={!css} onClick={copy}>
          <ClipboardDocumentIcon className="icon small" />Copy CSS
        </button>
        <button type="button" disabled={!own} onClick={onRemove}>
          {initial ? <ArrowUturnLeftIcon className="icon small" /> : <TrashIcon className="icon small" />}
          {initial ? 'Revert' : 'Remove'}
        </button>
      </footer>
    </aside>
  )
}
