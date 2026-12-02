import {
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  ClipboardDocumentIcon,
  EllipsisHorizontalIcon,
  EyeIcon,
  FolderIcon,
  FunnelIcon,
  MapPinIcon,
  MoonIcon,
  SunIcon,
  TableCellsIcon,
  TrashIcon,
  ViewfinderCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { useCallback, useEffect, useMemo, useState } from 'react'
import Card from './components/Card.jsx'
import EditDialog from './components/EditDialog.jsx'
import FeedTable from './components/FeedTable.jsx'
import GradientDrawer from './components/GradientDrawer.jsx'
import MarkDialog from './components/MarkDialog.jsx'
import Menu from './components/Menu.jsx'
import MissingFile from './components/MissingFile.jsx'
import ProposalDialog from './components/ProposalDialog.jsx'
import Summary from './components/Summary.jsx'
import { SIZES } from './data/presets.js'
import { useImages } from './hooks/useImages.js'
import { useSavedState } from './hooks/useSavedState.js'
import { useTemplate } from './hooks/useTemplate.js'
import { feedCards, sizeCards, withPosition } from './lib/cards.js'
import { editRows, feedFields, templateFields } from './lib/content.js'
import { applyEdits, loadFeedFile, parseFeed, updatedFeed } from './lib/feed.js'
import { positionFor } from './lib/focal.js'
import { parseCss, redden } from './lib/gradient.js'
import { findImage } from './lib/template.js'
import { parseReference, toCss } from './lib/position.js'
import './App.css'

const bySizeThenRow = (a, b) =>
  a.size.width - b.size.width || a.size.height - b.size.height || (a.row ?? 0) - (b.row ?? 0)
const byCreative = (a, b) => (a.row ?? Infinity) - (b.row ?? Infinity) || a.order - b.order

const without = (object, key) => {
  const { [key]: _, ...rest } = object
  return rest
}

export default function App() {
  const [message, setMessage] = useState('')
  const [marking, setMarking] = useState(null) // versionId whose car is being marked
  const [editing, setEditing] = useState(null) // key of the banner whose content is open
  const [shading, setShading] = useState(null) // key of the banner whose gradient drawer is open
  const [red, setRed] = useState(false) // preview the open gradient in red
  const closeShading = useCallback(() => {
    setShading(null)
    setRed(false)
  }, [])
  const [proposal, setProposal] = useState({}) // card key -> position awaiting approval
  const [state, setState, initial] = useSavedState(setMessage)
  const { images, add, remove, clear } = useImages(setMessage)
  const { template, load: loadTemplate, clear: clearTemplate } = useTemplate(setMessage)
  const { versions, view } = state

  const setView = (change) => setState((s) => ({ ...s, view: { ...s.view, ...change } }))

  // Until a theme is chosen, follow the system's.
  const theme = view.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const feed = useMemo(() => {
    try {
      return state.feed ? parseFeed(state.feed) : null
    } catch {
      return null
    }
  }, [state.feed])

  // "feed" shows the CSV rows; the other sets show every image on preset sizes.
  const set = view.set === 'feed' && !feed ? 'template' : view.set
  const presets = SIZES.filter((size) => size.set === (set === 'feed' ? 'template' : set))
  const cards = set === 'feed' ? feedCards(state, images, editRows(feed, state.content), presets) : sizeCards(state, images, presets)
  // Proposals are compared with the current position in a pop-up until approved.
  const waiting = cards
    .filter((card) => proposal[card.key])
    .map((card) => withPosition({ ...card, before: card.after, proposed: true }, proposal[card.key]))
  const sizes = [...new Map(cards.map((card) => [card.size.id, card.size])).values()].sort(
    (a, b) => a.width - b.width || a.height - b.height,
  )
  const sizeFilter = sizes.some((size) => size.id === view.size) ? view.size : ''
  const showTable = Boolean(feed) && view.tab === 'table'

  // Gradients are per banner, keyed like positions: by row key or image:size.
  const rowShades = Object.fromEntries(
    (feed?.rows ?? []).filter((row) => state.gradients[row.key]).map((row) => [row.key, state.gradients[row.key]]),
  )
  const feedEdits = feed ? applyEdits(feed, state.feedMoved, rowShades, state.content).edits.length : 0
  const missing = [...new Set(cards.filter((c) => c.data && !c.image && c.name).map((c) => c.name))]
  const unnamed = cards.filter((c) => c.data && !c.name).map((c) => c.row)

  // Ignore a saved choice once that image is gone.
  const imageFilter = versions.some((v) => v.id === view.image && images[v.imageId]) ? view.image : ''
  const shown = cards
    .filter((card) => !imageFilter || card.versionId === imageFilter)
    .filter((card) => !sizeFilter || card.size.id === sizeFilter)
    .sort(view.sortBy === 'size' ? bySizeThenRow : byCreative)
  // One image is a single group, so its sizes sit side by side instead of one per heading.
  const imageName = versions.find((v) => v.id === imageFilter)?.name
  const groups = Map.groupBy(shown, (card) => imageName ?? (view.sortBy === 'size' ? card.size.label : card.title))
  const edited = cards.filter((card) => card.edited)

  // `as` stands the file in for an image the feed names differently.
  const addImages = async (files, as) => {
    setMessage('')
    for (const file of files) {
      try {
        const record = await add(file)
        const version = { id: crypto.randomUUID(), imageId: record.id, name: as ?? record.name }
        setState((s) => ({ ...s, versions: [...s.versions, version] }))
      } catch {
        setMessage(`Could not open ${file.name}. Use a JPG, PNG, WebP or AVIF image.`)
      }
    }
  }

  const loadPositions = async (file) => {
    const found = parseReference(await file.text())
    if (!found.length) {
      setMessage(`No row positions found in ${file.name}.`)
      return
    }
    if (Object.keys(state.moved).length && !window.confirm('Replace your edited positions?')) return
    setState((s) => ({ ...s, refs: found, moved: {} }))
    setMessage(`Loaded ${found.length} positions from ${file.name}.`)
  }

  // Writes positions into the saved state, for image cards and feed rows alike.
  const save = (list) =>
    setState((s) => {
      const moved = { ...s.moved }
      const feedMoved = { ...s.feedMoved }
      for (const [card, position] of list) {
        if (card.data) feedMoved[card.key] = position
        else moved[card.versionId] = { ...moved[card.versionId], [card.size.id]: position }
      }
      return { ...s, moved, feedMoved }
    })

  const propose = (versionId, mark) => {
    const targets = cards.filter((card) => card.versionId === versionId)
    setProposal(
      Object.fromEntries(
        targets.map((card) => [card.key, positionFor(card.image, card.box, card.size, mark, card.after)]),
      ),
    )
    setState((s) => ({ ...s, marks: { ...s.marks, [versionId]: mark } }))
    setMarking(null)
    setMessage('')
  }

  const approve = () => {
    save(waiting.map((card) => [card, card.after]))
    setProposal({})
    setMessage(`Applied ${waiting.length} positions.`)
  }

  // While a card is proposed, adjustments change the proposal, not the saved position.
  const move = (card, position) => {
    if (card.proposed) {
      setProposal((p) => ({ ...p, [card.key]: position }))
      return
    }
    setState((s) =>
      card.data
        ? { ...s, feedMoved: { ...s.feedMoved, [card.key]: position } }
        : {
            ...s,
            moved: { ...s.moved, [card.versionId]: { ...s.moved[card.versionId], [card.size.id]: position } },
          },
    )
  }

  const reset = (card) => {
    if (card.proposed) {
      setProposal((p) => without(p, card.key))
      return
    }
    setState((s) =>
      card.data
        ? { ...s, feedMoved: without(s.feedMoved, card.key) }
        : { ...s, moved: { ...s.moved, [card.versionId]: without(s.moved[card.versionId], card.size.id) } },
    )
  }

  const addTemplate = async (files) => {
    setMessage('')
    try {
      await loadTemplate(files)
    } catch (error) {
      setMessage(error.message)
    }
  }

  const addFeed = async (file) => {
    try {
      const next = await loadFeedFile(file)
      const { rows, sheet } = parseFeed(next)
      const rowKeys = new Set(feed?.rows.map((row) => row.key))
      const count = new Set([...Object.keys(state.feedMoved), ...Object.keys(state.content).filter((k) => rowKeys.has(k))]).size
      if (count && !window.confirm(`Replace the feed and discard ${count} edited rows?`)) return
      setProposal({})
      setState((s) => ({ ...s, feed: next, feedMoved: {}, content: {}, view: { ...s.view, set: 'feed', size: '', tab: 'previews' } }))
      setMessage(`Loaded ${rows.length} rows from ${file.name}${sheet ? ` (sheet "${sheet.name}")` : ''}.`)
    } catch (error) {
      setMessage(`${file.name}: ${error.message}`)
    }
  }

  const downloadFeed = () => {
    try {
      const { name, blob } = updatedFeed(state.feed, feed, state.feedMoved, rowShades, state.content)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = name
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      setMessage(error.message)
    }
  }

  const removeVersion = (version) => {
    if (!window.confirm(`Remove ${version.name}?`)) return
    remove(version.imageId)
    setState((s) => ({
      ...s,
      versions: s.versions.filter((v) => v.id !== version.id),
      moved: without(s.moved, version.id),
      gradients: Object.fromEntries(Object.entries(s.gradients).filter(([key]) => !key.startsWith(`${version.id}:`))),
    }))
  }

  const clearAll = () => {
    if (!window.confirm('Delete every image, template, feed and position saved in this browser?')) return
    clear()
    clearTemplate()
    setProposal({})
    setState(initial())
    setMessage('')
  }

  const copy = async (list) => {
    const text = [...list]
      .filter((c) => c.image)
      .sort(byCreative)
      .map((c) => `/* ${c.row ? `row ${c.row} - ` : ''}${c.size.label} - ${c.name} */\n${toCss(c.after)}`)
      .join('\n\n')
    try {
      await navigator.clipboard.writeText(text)
      setMessage('Copied the CSS.')
    } catch {
      setMessage('The browser blocked clipboard access.')
    }
  }

  const addMissing = (file, name) => {
    const matches = findImage(name, [{ name: file.name }])
    const standIn = !matches && window.confirm(`The feed asks for ${name}.\n\nUse ${file.name} for it?`)
    addImages([file], standIn ? name : undefined)
  }

  const dropImages = (event) => {
    event.preventDefault()
    addImages([...event.dataTransfer.files].filter((file) => file.type.startsWith('image/')))
  }

  const pickFiles = (handler) => (event) => {
    const files = [...event.target.files]
    event.target.value = ''
    handler(files)
  }

  const editCard = cards.find((card) => card.key === editing)
  const editRow = editCard?.data && feed.rows.find((row) => row.key === editing)
  const config = template?.config ?? {}
  const saveContent = (values) => {
    setState((s) => ({
      ...s,
      content: Object.keys(values).length ? { ...s.content, [editing]: values } : without(s.content, editing),
    }))
    setEditing(null)
  }

  const shadeCard = !showTable && cards.find((card) => card.key === shading && card.image)
  const siblings = shadeCard ? cards.filter((c) => c.versionId === shadeCard.versionId && c.key !== shadeCard.key) : []

  const cardProps = (card) => ({
    shade: red && card.key === shading && state.gradients[card.key]
      ? redden(state.gradients[card.key])
      : state.gradients[card.key],
    step: view.step,
    showCss: view.showCss,
    template,
    platform: view.adPlatform,
    guides: view.guides,
    mark: state.marks[card.versionId],
    showMark: view.showMark,
    onChange: (position) => move(card, position),
    onReset: () => reset(card),
  })

  const filters = [sizeFilter, imageFilter].filter(Boolean).length
  const check = (checked, onChange, text) => (
    <label key={text} className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {text}
    </label>
  )

  return (
    <div className={['page', !view.carArea && 'no-car-area', shadeCard && 'with-drawer'].filter(Boolean).join(' ')}>
    {view.filterPanel && !showTable && (
      <aside className="side-panel" aria-label="Sort and filter">
        <header>
          <strong>Sort &amp; Filter</strong>
          <button type="button" className="ghost" aria-label="Close sort and filter"
            onClick={() => setView({ filterPanel: false })}><XMarkIcon className="icon" /></button>
        </header>
        <fieldset>
          <legend>Sort by</legend>
          {[['size', 'Size'], ['set', 'Creative']].map(([value, label]) => (
            <label key={value}>
              <input type="radio" name="sort" checked={view.sortBy === value} onChange={() => setView({ sortBy: value })} />
              {label}
            </label>
          ))}
        </fieldset>
        <label>
          Size:
          <select value={sizeFilter} onChange={(e) => setView({ size: e.target.value })}>
            <option value="">All sizes</option>
            {sizes.map((size) => (
              <option key={size.id} value={size.id}>{size.label}</option>
            ))}
          </select>
        </label>
        <label>
          Image:
          <select value={imageFilter} onChange={(e) => setView({ image: e.target.value })}>
            <option value="">All images</option>
            {versions.map((version) => (
              <option key={version.id} value={version.id}>{version.name}</option>
            ))}
          </select>
        </label>
      </aside>
    )}
    <div className={['panel', view.afterOnly && 'afteronly', view.focus && 'focus', view.zoom && 'zoomed'].filter(Boolean).join(' ')}
      style={{ '--zoom': view.zoom / 100 }}>
      <div className="panel-header">
        <div className="dropzone" onDragOver={(e) => e.preventDefault()} onDrop={dropImages}>
          <label className="btn btn-primary file">
            <ArrowUpTrayIcon className="icon" />Add images
            <input type="file" accept="image/*" multiple onChange={pickFiles(addImages)} />
          </label>
          <label className="btn file">
            <FolderIcon className="icon" />Template folder
            {/* webkitdirectory lets the picker choose the whole template folder. */}
            <input type="file" webkitdirectory="" onChange={pickFiles(addTemplate)} />
          </label>
          <label className="btn file">
            <TableCellsIcon className="icon" />Feed (CSV / XLSX)
            <input type="file" accept=".csv,.xlsx,text/csv" onChange={pickFiles(([file]) => addFeed(file))} />
          </label>
          <span className="hint">or drag &amp; drop images here</span>
        </div>
        <button type="button" className="icon-button" aria-label={`Use ${theme === 'dark' ? 'light' : 'dark'} theme`}
          onClick={() => setView({ theme: theme === 'dark' ? 'light' : 'dark' })}>
          {theme === 'dark' ? <SunIcon className="icon" /> : <MoonIcon className="icon" />}
        </button>
        <Menu ariaLabel="More actions" className="icon-button" label={<EllipsisHorizontalIcon className="icon" />}>
          <label className="menu-item file">
            <MapPinIcon className="icon" />Load positions
            <input type="file" accept=".html,.css" onChange={pickFiles(([file]) => loadPositions(file))} />
          </label>
          <button type="button" className="menu-item danger" onClick={clearAll}>
            <TrashIcon className="icon" />Clear everything
          </button>
        </Menu>
      </div>

      <div className="bar">
        {feed && (
          <nav className="tabs">
            <button type="button" aria-pressed={!showTable} onClick={() => setView({ tab: 'previews' })}>Previews</button>
            <button type="button" aria-pressed={showTable} onClick={() => setView({ tab: 'table' })}>Feed table</button>
          </nav>
        )}
        {!showTable && (
          <>
            <label className="pill">
              Sizes:
              <select value={set} onChange={(e) => { setProposal({}); setView({ set: e.target.value, size: '' }) }}>
                {feed && <option value="feed">Feed rows</option>}
                <option value="template">Template sizes</option>
                <option value="social">Social safe zones</option>
              </select>
            </label>
            <button type="button" className="pill" aria-pressed={view.filterPanel}
              onClick={() => setView({ filterPanel: !view.filterPanel })}>
              <FunnelIcon className="icon" />Sort &amp; Filter{filters > 0 && <span className="badge">{filters}</span>}
            </button>
            {/* Percent of the banner's real pixels. */}
            <div className="zoom" role="group" aria-label="Preview size">
              {[25, 50, 0, 75, 100].map((zoom) => (
                <button key={zoom} type="button" aria-pressed={view.zoom === zoom} onClick={() => setView({ zoom })}>
                  {zoom ? `${zoom}%` : 'Default'}
                </button>
              ))}
            </div>
          </>
        )}
        <div className="bar-end">
          {!showTable && (
            <>
              <Menu label={<><EyeIcon className="icon" />View</>}>
                <fieldset>
                  <legend>Guides</legend>
                  {check(view.carArea, (on) => setView({ carArea: on }), 'Yellow line')}
                  {check(view.showMark, (on) => setView({ showMark: on }), 'Car box / point')}
                  {template && [['safe', 'safeZoneGuide'], ['car', 'Car guide'], ['grid', 'Grid']].map(([key, text]) =>
                    check(view.guides[key], (on) => setView({ guides: { ...view.guides, [key]: on } }), text))}
                </fieldset>
                <fieldset>
                  <legend>Preview</legend>
                  {check(view.afterOnly, (on) => setView({ afterOnly: on }), 'After only')}
                  {check(view.showCss, (on) => setView({ showCss: on }), 'Show CSS')}
                  {template && (
                    <label className="field">
                      ad_platform:
                      <select value={view.adPlatform} onChange={(e) => setView({ adPlatform: e.target.value })}>
                        <option value="">{set === 'feed' ? 'From feed' : 'From size'}</option>
                        {(template.config.ad_platform?.value ?? []).map((option) => (
                          <option key={option.label}>{option.label}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className="field">
                    Arrow step:
                    <select value={view.step} onChange={(e) => setView({ step: Number(e.target.value) })}>
                      {[1, 5, 10, 50].map((n) => (
                        <option key={n} value={n}>{n}px</option>
                      ))}
                    </select>
                  </label>
                </fieldset>
              </Menu>
              <button type="button" className="pill" aria-pressed={view.focus} onClick={() => setView({ focus: !view.focus })}>
                <ViewfinderCircleIcon className="icon" />Focus
              </button>
              <Menu label={<><ClipboardDocumentIcon className="icon" />Copy CSS</>}>
                <button type="button" className="menu-item" disabled={!edited.length} onClick={() => copy(edited)}>
                  Copy edited CSS ({edited.length})
                </button>
                <button type="button" className="menu-item" disabled={!shown.length} onClick={() => copy(shown)}>
                  Copy shown CSS
                </button>
              </Menu>
            </>
          )}
          {(set === 'feed' || showTable) && feed && (
            <button type="button" className="pill primary" disabled={!feedEdits} onClick={downloadFeed}>
              <ArrowDownTrayIcon className="icon" />Download updated {state.feed.xlsx ? 'XLSX' : 'CSV'}
            </button>
          )}
        </div>
      </div>

      {marking && images[versions.find((v) => v.id === marking)?.imageId] && (
        <MarkDialog
          image={images[versions.find((v) => v.id === marking).imageId]}
          name={versions.find((v) => v.id === marking).name}
          initial={state.marks[marking]}
          onCancel={() => setMarking(null)}
          onPreview={(mark) => propose(marking, mark)}
        />
      )}

      {message && <p className="status" role="status">{message}</p>}

      <p className="status">
        Template: {template ? template.name : 'none'} · Feed:{' '}
        {feed ? `${state.feed.name} (${feed.rows.length} rows)` : 'none'}
      </p>
      {set === 'feed' && !template && <p className="edited">Add the template folder to see rows with copy, logo and safe-zone guide.</p>}
      {set !== 'feed' && !template && versions.length > 0 && (
        <p className="edited">Red shading is built in. Add the template folder to use its safe-zone guides.</p>
      )}
      {unnamed.length > 0 && <p className="bad">No image named in row {unnamed.join(', ')}.</p>}

      {showTable ? (
        <FeedTable feed={feed} moved={state.feedMoved} gradients={rowShades} content={state.content}
          onReset={(key) => setState((s) => ({ ...s, feedMoved: without(s.feedMoved, key), content: without(s.content, key) }))} />
      ) : (
        <>
      <ul className="files">
        {versions
          .filter((version) => images[version.imageId])
          .map((version) => (
            <Summary key={version.id} version={version} image={images[version.imageId]}
              cards={cards.filter((c) => c.versionId === version.id)}
              selected={imageFilter === version.id}
              onShowOnly={() => setView({ image: imageFilter === version.id ? '' : version.id, size: '' })}
              onMark={() => setMarking(version.id)}
              onRemove={() => removeVersion(version)} onMessage={setMessage} />
          ))}
        {missing.map((name) => (
          <MissingFile key={name} name={name} onFile={(file) => addMissing(file, name)} />
        ))}
      </ul>
      {!versions.length && !feed && <p>Add your images, then a template folder and a CSV or XLSX feed.</p>}

      {imageFilter && !shown.length && <p>No rows or sizes here use this image.</p>}

      {[...groups].map(([name, list]) => (
        <section key={name}>
          <h2>{name}</h2>
          <div className={imageFilter ? 'group wrap' : 'group'}>
            {list.map((card) => (
              <Card key={card.key} card={card} {...cardProps(card)} onMark={() => setMarking(card.versionId)}
                onEdit={card.data || template ? () => setEditing(card.key) : undefined}
                shading={card.key === shading} onGradient={() => { setRed(false); setShading(card.key) }} />
            ))}
          </div>
        </section>
      ))}
        </>
      )}
    </div>
    {shadeCard && (
      <GradientDrawer
        title={`${shadeCard.row ? `Row ${shadeCard.row} · ` : ''}${shadeCard.size.label} · ${shadeCard.title}`}
        key={shading}
        own={state.gradients[shading]}
        // A sheet that already has a gradient in css_version opens with it.
        initial={parseCss(shadeCard.data?.css_version ?? '')}
        red={red}
        onRed={(on) => {
          setRed(on)
          // Red needs a setting of this banner to colour.
          const current = state.gradients[shading] ?? parseCss(shadeCard.data?.css_version ?? '')
          if (on && current) setState((s) => ({ ...s, gradients: { ...s.gradients, [shading]: current } }))
        }}
        others={siblings.length}
        onChange={(setting) => setState((s) => ({ ...s, gradients: { ...s.gradients, [shading]: setting } }))}
        onApplyOthers={() => {
          setState((s) => ({
            ...s,
            gradients: { ...s.gradients, ...Object.fromEntries(siblings.map((c) => [c.key, s.gradients[shading]])) },
          }))
          setMessage(`Applied the gradient to ${siblings.length} other banners.`)
        }}
        onRemove={() => setState((s) => ({ ...s, gradients: without(s.gradients, shading) }))}
        onClose={closeShading}
        onMessage={setMessage}
      />
    )}
    {editCard && (
      <EditDialog
        key={editing}
        title={`${editCard.row ? `row ${editCard.row} · ` : ''}${editCard.size.label}`}
        fields={editRow
          ? feedFields(feed, editRow, state.content[editing], config)
          : templateFields(state.content[editing], config)}
        images={versions.map((v) => v.name)}
        hasEdits={Boolean(state.content[editing])}
        onSave={saveContent}
        onRevert={() => saveContent({})}
        onClose={() => setEditing(null)}
      />
    )}
    {/* Outside the wrapper so "After only" doesn't hide the current position. */}
    {waiting.length > 0 && (
      <ProposalDialog cards={waiting} cardProps={cardProps} onApprove={approve} onDiscard={() => setProposal({})} />
    )}
    </div>
  )
}
