import {
  ArrowDownTrayIcon,
  EllipsisHorizontalIcon,
  EyeIcon,
  MapPinIcon,
  MoonIcon,
  ShieldCheckIcon,
  Squares2X2Icon,
  StopIcon,
  TruckIcon,
  QuestionMarkCircleIcon,
  SunIcon,
  TrashIcon,
  ViewfinderCircleIcon,
  MinusIcon,
  PlusIcon,
} from '@heroicons/react/24/outline'
import { useCallback, useEffect, useMemo, useState } from 'react'
import Card from './components/Card.jsx'
import EditDialog from './components/EditDialog.jsx'
import FeedTable from './components/FeedTable.jsx'
import SheetTable from './components/SheetTable.jsx'
import Toast from './components/Toast.jsx'
// GRADIENT-OFF
// import GradientDrawer from './components/GradientDrawer.jsx'
import HelpDialog from './components/HelpDialog.jsx'
import MarkDialog from './components/MarkDialog.jsx'
import HideNoImage from './components/HideNoImage.jsx'
import RouteChoice from './components/RouteChoice.jsx'
import Menu from './components/Menu.jsx'
import MissingFile from './components/MissingFile.jsx'
import Pickers from './components/Pickers.jsx'
import ProposalDialog from './components/ProposalDialog.jsx'
import SizeDialog from './components/SizeDialog.jsx'
import Summary from './components/Summary.jsx'
import { SIZES } from './data/presets.js'
import { IMAGE_MODES } from './lib/sizeImage.js'
import { ROUTES } from './lib/routes.js'
import { useImages } from './hooks/useImages.js'
import { useSavedState } from './hooks/useSavedState.js'
import { useTemplate } from './hooks/useTemplate.js'
import { feedCards, sizeCards, withPosition } from './lib/cards.js'
import { editRows, feedFields, setCell, templateFields } from './lib/content.js'
import { applyEdits, listSheets, loadFeedFile, parseFeed, updatedFeed } from './lib/feed.js'
import { applyView } from './lib/tableView.js'
import { undoMessage } from './lib/undoMessage.js'
import { groupName, previewOrder } from './lib/previewSort.js'
import { arrangeRows, insertRow, originalList, removeRow, setAddedCell } from './lib/rows.js'
import { positionFor } from './lib/focal.js'
import { imageElements, isNoImage, usesNoImage } from './lib/noimage.js'
// GRADIENT-OFF
// import { parseCss, redden } from './lib/gradient.js'
import { findImage } from './lib/template.js'
import { parseReference } from './lib/position.js'
import './App.css'

// Preview sizes from smallest to biggest, as − and + step through them. 0 is Default (fit),
// which for most sizes lands between 25% and 50% of real pixels.
const ZOOMS = [25, 0, 40, 50, 60, 75, 100]


const without = (object, key) => {
  const { [key]: _, ...rest } = object
  return rest
}

export default function App() {
  const [message, setMessage] = useState('')
  const [toast, setToast] = useState(null)
  const [jump, setJump] = useState(null) // key of the feed row to open the table at
  const [spot, setSpot] = useState(null) // key of the preview a table row asked to see
  useEffect(() => {
    if (spot) document.querySelector(`[data-card="${CSS.escape(spot)}"]`)?.scrollIntoView({ block: 'center', inline: 'center' })
  }, [spot])
  const closeToast = useCallback(() => setToast(null), [])
  const [marking, setMarking] = useState(null) // versionId whose car is being marked
  const [editing, setEditing] = useState(null) // key of the banner whose content is open
  const [choosing, setChoosing] = useState(false) // the size pop-up
  const [helpOpen, setHelpOpen] = useState(false)
  // GRADIENT-OFF
  // const [shading, setShading] = useState(null) // key of the banner whose gradient drawer is open
  // const [red, setRed] = useState(false) // preview the open gradient in red
  // const closeShading = useCallback(() => {
  //   setShading(null)
  //   setRed(false)
  // }, [])
  const [proposal, setProposal] = useState({}) // card key -> position awaiting approval
  const [state, setState, initial] = useSavedState(setMessage)
  const { images, add, remove, clear } = useImages(setMessage)
  const { template, load: loadTemplate, clear: clearTemplate } = useTemplate(setMessage)
  const { versions, view } = state

  // One image per size: the images a size shows, one per card.
  const setSlots = (sizeId, slots) => setState((s) => ({ ...s, sizeImages: { ...s.sizeImages, [sizeId]: slots } }))
  const setView = (change) => setState((s) => ({ ...s, view: { ...s.view, ...change } }))

  // Until a theme is chosen, follow the system's.
  const theme = view.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // The file as uploaded, and then with its rows added or removed.
  const base = useMemo(() => {
    try {
      return state.feed ? parseFeed(state.feed) : null
    } catch {
      return null
    }
  }, [state.feed])
  const feed = useMemo(() => base && arrangeRows(base, state.rowList), [base, state.rowList])
  // The workbook's tabs, for the Feed table. Only the one parsed above can be edited.
  const sheets = useMemo(() => (feed ? listSheets(state.feed) : []), [feed, state.feed])
  const otherSheet = sheets.find((sheet) => sheet.name === view.tableSheet && sheet.name !== feed.sheet.name)

  // "feed" shows the CSV rows; the other sets show every image on preset sizes.
  const set = view.set === 'feed' && !feed ? 'template' : view.set
  const perSize = set !== 'feed' && view.imageMode === 'each'
  const presets = SIZES.filter((size) => size.set === (set === 'feed' ? 'template' : set))
  const cards = set === 'feed' ? feedCards(state, images, editRows(feed, state.content), presets) : sizeCards(state, images, presets)
  // Proposals are compared with the current position in a pop-up until approved.
  const waiting = cards
    .filter((card) => proposal[card.key])
    .map((card) => withPosition({ ...card, before: card.after, proposed: true }, proposal[card.key]))
  const sizes = [...new Map(cards.map((card) => [card.size.id, card.size])).values()].sort(
    (a, b) => a.width - b.width || a.height - b.height,
  )
  // Nothing is shown until the user ticks it.
  const chosen = new Set(view.chosenSizes)
  const picked = cards.filter((card) => chosen.has(card.size.id))
  const pickedCount = sizes.filter((size) => chosen.has(size.id)).length
  const tickSizes = (ids, on) =>
    setView({ chosenSizes: on ? [...new Set([...view.chosenSizes, ...ids])] : view.chosenSizes.filter((id) => !ids.includes(id)) })
  const showTable = Boolean(feed) && view.tab === 'table'

  // GRADIENT-OFF
  // // Gradients are per banner, keyed like positions: by row key or image:size.
  // const rowShades = Object.fromEntries(
  //   (feed?.rows ?? []).filter((row) => state.gradients[row.key]).map((row) => [row.key, state.gradients[row.key]]),
  // )
  const rowShades = {} // nothing is drawn or written while gradients are off
  const feedEdits = feed ? applyEdits(feed, state.feedMoved, rowShades, state.content).edits.length : 0
  const missing = [...new Set(cards.filter((c) => c.data && !c.image && c.name && !isNoImage(c.name)).map((c) => c.name))]
  const unnamed = cards.filter((c) => c.data && !c.name).map((c) => c.row)

  // The Image checkboxes: every added image, and the rows still waiting for one ('').
  const listed = versions.filter((v) => images[v.imageId])
  const imageChoices = [
    ...listed.map((v) => ({ id: v.id, name: v.name })),
    ...(cards.some((card) => !card.versionId) ? [{ id: '', name: 'No image yet' }] : []),
  ]
  // What is stored is what's unticked, so a new image shows. Ids that are gone are ignored.
  const hidden = view.hiddenImages.filter((id) => imageChoices.some((choice) => choice.id === id))
  const imageFilter = hidden.length > 0
  const ticked = imageChoices.filter((choice) => !hidden.includes(choice.id))
  const only = imageFilter && ticked.length === 1 ? ticked[0] : null
  // Only a feed has Version Names; without one, an older or unusable choice falls back to image.
  const sortBy = ['size', 'image'].includes(view.sortBy) ? view.sortBy : set === 'feed' ? 'name' : 'image'
  // Banners using noimage.png in the ticked image elements can be hidden.
  const elements = set === 'feed' ? imageElements(feed) : []
  const hideIn = view.hideNoImageIn ?? []
  const blanked = (data) => Boolean(data) && usesNoImage(data, hideIn)
  const shown = picked
    .filter((card) => !hidden.includes(card.versionId ?? ''))
    .filter((card) => !blanked(card.data))
    .sort(previewOrder(sortBy))
  // One image is a single group, so its sizes sit side by side instead of one per heading.
  // Likewise one image per size, where each size has a single card.
  const together = only?.name ?? (perSize && sortBy === 'size' ? 'One image per size' : undefined)
  const groups = Map.groupBy(shown, (card) => together ?? groupName(card, sortBy))

  // `as` stands the file in for an image the feed names differently. `ask` opens the size choice.
  const addImages = async (files, as, ask = true) => {
    setMessage('')
    for (const file of files) {
      try {
        const record = await add(file)
        const version = { id: crypto.randomUUID(), imageId: record.id, name: as ?? record.name }
        setState((s) => ({ ...s, versions: [...s.versions, version] }))
        if (ask) setChoosing(true)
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
    const targets = picked.filter((card) => card.versionId === versionId)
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
      if ((count || state.rowList) && !window.confirm(`Replace the feed and discard your ${[count && `${count} edited rows`, state.rowList && 'added or deleted rows'].filter(Boolean).join(' and ')}?`)) return
      setProposal({})
      setState((s) => ({ ...s, feed: next, rowList: null, rowHistory: [], feedMoved: {}, content: {}, view: { ...s.view, set: 'feed', tab: 'previews', tableSort: null, tableFilters: {}, tableSheet: '', sheetViews: {} } }))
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

  // A new id each time, so the same message shows again.
  const notify = (next) => setToast((last) => ({ ...next, id: (last?.id ?? 0) + 1 }))

  // Copies `text` and says so in a toast.
  const copyText = async (text, done = 'Copied to clipboard.') => {
    try {
      await navigator.clipboard.writeText(text)
      notify({ text: done })
    } catch {
      notify({ text: 'Could not copy: the browser blocked clipboard access.', failed: true })
    }
  }

  const addMissing = (file, name) => {
    const matches = findImage(name, [{ name: file.name }])
    const standIn = !matches && window.confirm(`The feed asks for ${name}.\n\nUse ${file.name} for it?`)
    addImages([file], standIn ? name : undefined, false)
  }

  const dropImages = (event) => {
    event.preventDefault()
    if (empty && !route) {
      setMessage('Choose a route first.')
      return
    }
    addImages([...event.dataTransfer.files].filter((file) => file.type.startsWith('image/')))
  }

  const pickFiles = (handler) => (event) => {
    const files = [...event.target.files]
    event.target.value = ''
    handler(files)
  }

  // The Feed table's undo arrow: drops one row's edits and says what went back.
  const undoEdit = (key) => {
    const moved = without(state.feedMoved, key)
    const content = without(state.content, key)
    const { index, n } = feed.rows.find((row) => row.key === key)
    const edited = applyEdits(feed, state.feedMoved, rowShades, state.content).table
    const restored = applyEdits(feed, moved, rowShades, content).table
    setState((s) => ({ ...s, feedMoved: without(s.feedMoved, key), content: without(s.content, key) }))
    notify({ text: undoMessage(n, edited[feed.header], edited[index], restored[index]), ms: 6000 })
  }

  // Opens the Feed table at a preview's row. Filters are kept unless they would hide it.
  const viewInFeed = (key) => {
    const { index } = feed.rows.find((row) => row.key === key)
    const { table } = applyEdits(feed, state.feedMoved, rowShades, state.content)
    const columns = table[feed.header].map((_, i) => i)
    const title = (i) => table[feed.header][i].trim()
    const shownColumns = columns.filter((i) => !view.hiddenColumns.includes(title(i)))
    const { body } = applyView([{ cells: table[index], index }], shownColumns, title, null, view.tableFilters)
    setSpot(null)
    setJump(key)
    const blank = usesNoImage(editRows(feed, state.content).find((row) => row.key === key).data, view.hideNoImageRowsIn ?? [])
    setView({ tab: 'table', tableSheet: '', ...(body.length ? {} : { tableFilters: {} }), ...(blank ? { hideNoImageRowsIn: [] } : {}) })
  }

  // The other way round: opens Previews at a table row's banner, showing it if it was filtered out.
  const viewInPreviews = (key) => {
    const row = editRows(feed, state.content).find((r) => r.key === key)
    const size = `${row.width}x${row.height}`
    const ticked = view.chosenSizes.includes(size)
    const image = findImage(row.data.imgBackground, state.versions)
    const hiddenByImage = hidden.includes(image?.id ?? '')
    setSpot(key)
    setView({
      tab: 'previews',
      set: 'feed',
      ...(ticked ? {} : { chosenSizes: [...view.chosenSizes, size] }),
      ...(usesNoImage(row.data, view.hideNoImageIn ?? []) ? { hideNoImageIn: [] } : {}),
      ...(hiddenByImage ? { hiddenImages: hidden.filter((id) => id !== (image?.id ?? '')) } : {}),
    })
    if (!ticked) notify({ text: `Ticked ${size} under Sizes so this preview shows.`, ms: 4000 })
  }

  const editCard = cards.find((card) => card.key === editing)
  const editRow = editCard?.data && feed.rows.find((row) => row.key === editing)
  const config = template?.config ?? {}
  // `fields` are the ids the pop-up showed; cells typed into the table elsewhere are kept.
  const saveContent = (values, fields) => {
    setState((s) => {
      const kept = fields ? Object.entries(s.content[editing] ?? {}).filter(([id]) => !fields.includes(id)) : []
      const next = { ...Object.fromEntries(kept), ...values }
      return { ...s, content: Object.keys(next).length ? { ...s.content, [editing]: next } : without(s.content, editing) }
    })
    setEditing(null)
  }
  // A typed position or css_version replaces what dragging or the gradient drawer would write there.
  // Adds, duplicates or deletes: `change` gets the current list and returns the new one.
  const changeRows = (change, more = {}) => {
    const next = change(state.rowList ?? originalList(base))
    try {
      arrangeRows(base, next)
    } catch {
      setMessage('A feed needs at least one row with a size.')
      return
    }
    setState((s) => ({ ...s, ...more, rowList: next, rowHistory: [...s.rowHistory, s.rowList].slice(-20) }))
  }
  // `index` is a table line; the new row goes under it. A copy takes what that line says now.
  const addRow = (index, copy) => {
    const at = index - base.header - 1
    const list = state.rowList ?? originalList(base)
    const item = list[at]
    const from = typeof item === 'number' ? item : item.from
    const id = crypto.randomUUID()
    const { table } = applyEdits(feed, state.feedMoved, rowShades, state.content)
    const width = Math.max(table[feed.header].length, table[index].length)
    const cells = Array.from({ length: width }, (_, i) => (copy ? (table[index][i] ?? '') : ''))
    // A column the sheet doesn't have can't carry the position or gradient, so copy those too.
    const source = feed.rows.find((row) => row.index === index)?.key
    const key = `added:${id}`
    const more = {}
    if (copy && feed.focalColumn < 0 && state.feedMoved[source]) more.feedMoved = { ...state.feedMoved, [key]: state.feedMoved[source] }
    // GRADIENT-OFF
    // if (copy && feed.cssColumn < 0 && state.gradients[source]) more.gradients = { ...state.gradients, [key]: state.gradients[source] }
    changeRows((current) => insertRow(current, at + 1, { id, from, cells }), more)
    return key
  }
  const deleteRow = (index) => changeRows((list) => removeRow(list, index - base.header - 1))
  const undoRows = () =>
    setState((s) => ({ ...s, rowList: s.rowHistory.at(-1) ?? null, rowHistory: s.rowHistory.slice(0, -1) }))

  // A new row holds its own cells; an original row keeps its edits apart from the file.
  const editCell = (key, column, value) =>
    setState((s) => ({
      ...s,
      ...(key.startsWith('added:')
        ? { rowList: setAddedCell(s.rowList, key, column, value), content: { ...s.content, [key]: without(s.content[key] ?? {}, column) } }
        : { content: setCell(s.content, feed, key, column, value) }),
      feedMoved: column === feed.focalColumn ? without(s.feedMoved, key) : s.feedMoved,
      // GRADIENT-OFF
      // gradients: column === feed.cssColumn ? without(s.gradients, key) : s.gradients,
    }))

  // GRADIENT-OFF
  // const shadeCard = !showTable && cards.find((card) => card.key === shading && card.image)
  // const siblings = shadeCard ? picked.filter((c) => c.versionId === shadeCard.versionId && c.key !== shadeCard.key) : []

  const empty = !versions.length && !feed && !template
  const pickers = {
    loaded: { images: versions.length > 0, template: Boolean(template), feed: Boolean(feed) },
    onImages: addImages, onTemplate: addTemplate,
    onFeed: addFeed,
  }

  // The route picked at the start, and what it uses that isn't loaded yet.
  const route = ROUTES.find((r) => r.id === view.route)
  const stillNeeded = (route?.needs ?? [])
    .filter((key) => !pickers.loaded[key])
    .map((key) => ({ images: 'images', template: 'template', feed: 'feed' })[key])
  // The start page stays until everything the route uses is added. Once through, later removals
  // don't send the user back.
  const ready = Boolean(route) && !stillNeeded.length
  const starting = empty || (Boolean(route) && !view.started && !ready)
  useEffect(() => {
    if (ready && !view.started) setState((s) => ({ ...s, view: { ...s.view, started: true } }))
  }, [ready, view.started, setState])
  // What each large card on the start page already holds.
  const added = {
    images: versions.length > 0 && `${versions.length} ${versions.length === 1 ? 'image' : 'images'} added`,
    template: template?.name,
    feed: feed && state.feed.name,
  }

  const cardProps = (card) => ({
    // GRADIENT-OFF
    // shade: red && card.key === shading && state.gradients[card.key]
    //   ? redden(state.gradients[card.key])
    //   : state.gradients[card.key],
    step: view.step,
    headings: feed?.table[feed.header],
    focalColumn: feed?.focalColumn,
    showCss: view.showCss,
    onCopyCss: (css) => copyText(css, 'CSS copied to clipboard.'),
    template,
    guides: view.guides,
    mark: state.marks[card.versionId],
    showMark: view.showMark,
    onChange: (position) => move(card, position),
    onReset: () => reset(card),
  })

  // One line per image, and one per image the feed still needs.
  const files = (
    <ul className="files">
      {listed.map((version) => (
        <Summary key={version.id} version={version} image={images[version.imageId]}
          cards={picked.filter((c) => c.versionId === version.id)}
          noSizes={!pickedCount}
          selected={!hidden.includes(version.id)}
          onToggle={() => setView({
            hiddenImages: hidden.includes(version.id) ? hidden.filter((id) => id !== version.id) : [...hidden, version.id],
          })}
          onMark={() => setMarking(version.id)}
          onRemove={() => removeVersion(version)} onMessage={setMessage} onCopy={copyText} />
      ))}
      {missing.map((name) => (
        <MissingFile key={name} name={name} onFile={(file) => addMissing(file, name)} />
      ))}
    </ul>
  )
  const shownFiles = listed.filter((version) => !hidden.includes(version.id)).length

  const zoomAt = Math.max(0, ZOOMS.indexOf(view.zoom))
  const check = (checked, onChange, text) => (
    <label key={text} className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {text}
    </label>
  )

  return (
    <div className={['page', !view.carArea && 'no-car-area' /* GRADIENT-OFF: , shadeCard && 'with-drawer' */].filter(Boolean).join(' ')}>
    <div className={['panel', view.afterOnly && 'afteronly', view.focus && 'focus', view.zoom && 'zoomed'].filter(Boolean).join(' ')}
      style={{ '--zoom': view.zoom / 100 }}>
      <div className="panel-header">
        <div className={starting ? 'spacer' : 'dropzone'} onDragOver={(e) => e.preventDefault()} onDrop={dropImages}>
          {!starting && <Pickers {...pickers} />}
          {!starting && <span className="hint">or drag &amp; drop images here</span>}
        </div>
        <button type="button" className="icon-button" aria-label="Help" title="How to use" onClick={() => setHelpOpen(true)}>
          <QuestionMarkCircleIcon className="icon" />
        </button>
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

      {starting && (
        <div className="start" onDragOver={(e) => e.preventDefault()} onDrop={dropImages}>
          <h1>Choose your route</h1>
          <RouteChoice value={view.route} onChoose={({ id, mode }) => { setMessage(''); setView({ route: id, imageMode: mode, started: false }) }} />
          {route && (
            <div className="start-cards">
              <Pickers large {...pickers} route={route} added={added} />
            </div>
          )}
          {!empty && <p className="still-needed" role="status">Still to add: {stillNeeded.join(', ')}</p>}
        </div>
      )}

      {!starting && (
      <div className="bar">
        {feed && (
          <nav className="tabs">
            <button type="button" aria-pressed={!showTable} onClick={() => setView({ tab: 'previews' })}>Previews</button>
            <button type="button" aria-pressed={showTable} onClick={() => { setSpot(null); setView({ tab: 'table' }) }}>Feed table</button>
          </nav>
        )}
        {!showTable && (
          <>
            <Menu align="left" label={<>Sizes: {!pickedCount ? 'none' : pickedCount === sizes.length ? 'All' : `${pickedCount} of ${sizes.length}`}</>}>
              <label className="field">
                Images:
                <select value={view.imageMode} disabled={set === 'feed'} title={set === 'feed' ? 'Feed rows keep their own image' : undefined}
                  onChange={(e) => { setProposal({}); setView({ imageMode: e.target.value, route: '' }) }}>
                  {!view.imageMode && <option value="">Choose…</option>}
                  {IMAGE_MODES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label className="field">
                From:
                <select value={set} onChange={(e) => { setProposal({}); setView({ set: e.target.value }) }}>
                  {feed && <option value="feed">Feed rows</option>}
                  <option value="template">Template sizes</option>
                  <option value="social">Social sizes</option>
                </select>
              </label>
              <fieldset>
                <legend>Show these sizes</legend>
                <div className="select-all">
                  <button type="button" onClick={(e) => { e.stopPropagation(); tickSizes(sizes.map((size) => size.id), true) }}>All</button>
                  <button type="button" onClick={(e) => { e.stopPropagation(); tickSizes(sizes.map((size) => size.id), false) }}>None</button>
                </div>
                {sizes.map((size) => check(chosen.has(size.id), (on) => tickSizes([size.id], on), size.label))}
                {!sizes.length && <p className="menu-note">Add images first.</p>}
              </fieldset>
            </Menu>
            <Menu align="left" label={<>
              Files: {!listed.length ? 'none' : !imageFilter ? 'All' : !shownFiles ? 'none' : `${shownFiles} of ${listed.length}`}
              {missing.length > 0 && <span className="missing-count">{missing.length} missing</span>}
            </>}>
              <div className="files-menu">
                {imageChoices.length > 0 && (
                  <label className="check all-images">
                    <input type="checkbox" checked={!imageFilter}
                      ref={(box) => { if (box) box.indeterminate = imageFilter && ticked.length > 0 }}
                      onChange={() => setView({ hiddenImages: imageFilter ? [] : imageChoices.map((choice) => choice.id) })} />
                    Select all
                  </label>
                )}
                {!listed.length && !missing.length && <p className="menu-note">No images yet.</p>}
                {files}
              </div>
            </Menu>
            {elements.length > 0 && (
              <HideNoImage chosen={hideIn} onChange={(names) => setView({ hideNoImageIn: names })}
                options={elements.map(({ name }) => ({ name, count: picked.filter((card) => card.data && usesNoImage(card.data, [name])).length }))} />
            )}
            <div className="sort-by">
              <span aria-hidden="true">Sort by:</span>
              <div className="zoom" role="group" aria-label="Sort by">
                {[['image', 'Image'], ['size', 'Size'], ...(set === 'feed' ? [['name', 'Version name']] : [])].map(([value, label]) => (
                  <button key={value} type="button" aria-pressed={sortBy === value} onClick={() => setView({ sortBy: value })}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {/* Percent of the banner's real pixels. */}
            <div className="sort-by">
              <span aria-hidden="true">View:</span>
              <div className="zoom" role="group" aria-label="Preview size">
                <button type="button" aria-label="Smaller previews" title="Smaller previews" disabled={zoomAt === 0}
                  onClick={() => setView({ zoom: ZOOMS[zoomAt - 1] })}><MinusIcon className="icon small" /></button>
                {/* The current step; clicking it goes back to Default. */}
                <button type="button" className="zoom-value" title="Back to Default" onClick={() => setView({ zoom: 0 })}>
                  {view.zoom ? `${view.zoom}%` : 'Default'}
                </button>
                <button type="button" aria-label="Bigger previews" title="Bigger previews" disabled={zoomAt === ZOOMS.length - 1}
                  onClick={() => setView({ zoom: ZOOMS[zoomAt + 1] })}><PlusIcon className="icon small" /></button>
              </div>
            </div>
            {/* Each guide is its own on/off button, so none is hidden in a menu. */}
            <div className="sort-by">
              <span aria-hidden="true">Guides:</span>
              <div className="zoom guide-toggles" role="group" aria-label="Guides">
                {[
                  ['Yellow line', StopIcon, view.carArea, (on) => setView({ carArea: on }), 'yellow'],
                  ['Car box / point', MapPinIcon, view.showMark, (on) => setView({ showMark: on })],
                  ...(template ? [['safe', 'safeZoneGuide', ShieldCheckIcon], ['car', 'Car guide', TruckIcon], ['grid', 'Grid', Squares2X2Icon]]
                    .map(([key, text, Icon]) => [text, Icon, view.guides[key], (on) => setView({ guides: { ...view.guides, [key]: on } })]) : []),
                ].map(([text, Icon, on, change, tone]) => (
                  <button key={text} type="button" className={tone} aria-pressed={on} aria-label={text}
                    title={`${text}: ${on ? 'on' : 'off'}`} onClick={() => change(!on)}>
                    <Icon className="icon" />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
        <div className="bar-end">
          {!showTable && (
            <>
              <Menu label={<><EyeIcon className="icon" />View</>}>
                <fieldset>
                  <legend>Preview</legend>
                  {check(view.afterOnly, (on) => setView({ afterOnly: on }), 'After only')}
                  {check(view.showCss, (on) => setView({ showCss: on }), 'Show CSS')}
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
            </>
          )}
          {showTable && (
            <button type="button" className="pill primary" disabled={!feedEdits && !state.rowList} onClick={downloadFeed}>
              <ArrowDownTrayIcon className="icon" />Download updated {state.feed.xlsx ? 'XLSX' : 'CSV'}
            </button>
          )}
        </div>
      </div>
      )}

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

      {!starting && (
      <>
      <p className="status loaded">
        <strong>Template:</strong> {template ? template.name : 'none'} · <strong>Feed:</strong>{' '}
        {feed ? <>{state.feed.name} <span className="row-count">({feed.rows.length} rows)</span></> : 'none'}
        {stillNeeded.length > 0 && <span className="still-needed"> · Still to add for your route: {stillNeeded.join(', ')}</span>}
      </p>
      {set === 'feed' && !template && <p className="edited">Add the template (folder or zip) to see rows with copy, logo and safe-zone guide.</p>}
      {unnamed.length > 0 && <p className="bad">No image named in row {unnamed.join(', ')}.</p>}

      {showTable && sheets.length > 1 && (
        <div className="sheet-tabs" role="group" aria-label="Workbook tabs">
          {sheets.map((sheet) => (
            <button key={sheet.name} type="button" aria-pressed={sheet.name === (otherSheet ?? feed.sheet).name}
              onClick={() => setView({ tableSheet: sheet.name })}>
              {sheet.name}
            </button>
          ))}
        </div>
      )}

      {showTable && otherSheet ? (
        <SheetTable key={otherSheet.name} sheet={otherSheet}
          rowHeight={view.rowHeight} onRowHeight={(rowHeight) => setView({ rowHeight })}
          widths={view.columnWidths} onWidths={(columnWidths) => setView({ columnWidths })}
          frozen={view.frozenColumns} onFrozen={(frozenColumns) => setView({ frozenColumns })}
          sort={view.sheetViews[otherSheet.name]?.sort ?? null} filters={view.sheetViews[otherSheet.name]?.filters ?? {}}
          onView={(next) => setView({ sheetViews: { ...view.sheetViews, [otherSheet.name]: { ...view.sheetViews[otherSheet.name], ...next } } })} />
      ) : showTable ? (
        <FeedTable feed={feed} moved={state.feedMoved} gradients={rowShades} content={state.content} onEdit={editCell}
          config={template?.config ?? {}}
          onAdd={addRow} onDelete={deleteRow} onUndoRows={undoRows} undoCount={state.rowHistory.length}
          jump={jump} onJumped={() => setJump(null)} onPreview={viewInPreviews}
          rowHeight={view.rowHeight}
          widths={view.columnWidths} onWidths={(columnWidths) => setView({ columnWidths })}
          frozen={view.frozenColumns} onFrozen={(frozenColumns) => setView({ frozenColumns })}
          hidden={view.hiddenColumns} onHidden={(hiddenColumns) => setView({ hiddenColumns })}
          sort={view.tableSort} filters={view.tableFilters} onView={setView}
          onContent={(content) => setState((s) => ({ ...s, content }))}
          hideNoImage={view.hideNoImageRowsIn ?? []}
          noImagePath={view.noImagePath ?? ''} onNoImagePath={(noImagePath) => setView({ noImagePath })}
          onReset={undoEdit} />
      ) : (
        <>
      {sizes.length > 0 && !pickedCount && (
        <div className="no-sizes">
          <p>No sizes selected yet.</p>
          <button type="button" className="btn btn-primary" onClick={() => setChoosing(true)}>Select sizes</button>
        </div>
      )}
      {pickedCount > 0 && picked.length > 0 && !shown.length && (
        <p>{imageFilter ? 'No previews use the ticked images.' : 'Every preview uses noimage.png and is hidden.'}</p>
      )}
      {shown.length > 0 && (
        <p className="total">
          <strong>{shown.length}</strong>
          {shown.length < cards.length ? ` of ${cards.length} creatives shown` : cards.length === 1 ? ' creative' : ' creatives'}
        </p>
      )}

      {[...groups].map(([name, list]) => (
        <section key={name}>
          <h2>{name}</h2>
          <div className={together ? 'group wrap' : 'group'}>
            {list.map((card) => (
              <Card key={card.key} card={card} {...cardProps(card)} onMark={() => setMarking(card.versionId)}
                onViewInFeed={card.data ? () => viewInFeed(card.key) : undefined}
                found={card.key === spot}
                onEdit={card.data || template ? () => setEditing(card.key) : undefined}
                choices={listed}
                onChoose={perSize ? (versionId) => setSlots(card.size.id, card.slots.map((id, i) => (i === card.slot ? versionId : id))) : undefined}
                onSlots={(slots) => setSlots(card.size.id, slots)}
                /* GRADIENT-OFF: shading={card.key === shading} onGradient={() => { setRed(false); setShading(card.key) }} */ />
            ))}
          </div>
        </section>
      ))}
        </>
      )}
      </>
      )}
    </div>
    {/* GRADIENT-OFF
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
    */}
    <Toast toast={toast} onDone={closeToast} />
    {/* Opens by itself on the first visit. */}
    {(helpOpen || !view.helpSeen) && (
      <HelpDialog onClose={() => { setHelpOpen(false); setView({ helpSeen: true }) }} />
    )}
    {choosing && !starting && sizes.length > 0 && (
      <SizeDialog
        sizes={sizes}
        chosen={view.chosenSizes}
        set={set}
        hasFeed={Boolean(feed)}
        onSet={(next) => { setProposal({}); setView({ set: next }) }}
        onDone={(ids) => { setView({ chosenSizes: ids }); setChoosing(false) }}
        onClose={() => setChoosing(false)}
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
