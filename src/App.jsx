import {
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  ClipboardDocumentIcon,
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
import Combination from './components/Combination.jsx'
import EditDialog from './components/EditDialog.jsx'
import FeedTable from './components/FeedTable.jsx'
import SheetTable from './components/SheetTable.jsx'
import Toast from './components/Toast.jsx'
// GRADIENT-OFF
// import GradientDrawer from './components/GradientDrawer.jsx'
import HelpDialog from './components/HelpDialog.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import ContrastDialog from './components/ContrastDialog.jsx'
import MarkDialog from './components/MarkDialog.jsx'
import StageMenu from './components/StageMenu.jsx'
import { activeStages, onStage, stageGroups } from './lib/stages.js'
import RouteChoice from './components/RouteChoice.jsx'
import Menu from './components/Menu.jsx'
import MissingFile from './components/MissingFile.jsx'
import Pickers from './components/Pickers.jsx'
import ProposalDialog from './components/ProposalDialog.jsx'
import SizeDialog from './components/SizeDialog.jsx'
import SizeMenu from './components/SizeMenu.jsx'
import Summary from './components/Summary.jsx'
import { DISPLAY_SIZES, SIZES } from './data/presets.js'
import { cellPicture, missingAssets } from './lib/assets.js'
import { CHECKS } from './lib/contrast.js'
import { ROUTES } from './lib/routes.js'
import { useImages } from './hooks/useImages.js'
import { useSavedState } from './hooks/useSavedState.js'
import { useTemplate } from './hooks/useTemplate.js'
import { feedCards, sizeCards, withPosition, withUploaded } from './lib/cards.js'
import { comboTabs, combineRows, pickedOptions } from './lib/combine.js'
import { editRows, feedFields, setCell, templateFields } from './lib/content.js'
import { applyEdits, listSheets, loadFeedFile, parseFeed, updatedFeed } from './lib/feed.js'
import { applyView } from './lib/tableView.js'
import { usedPaths } from './lib/usedPaths.js'
import { filledSheets, globalTab, inheritRows, readGlobal } from './lib/global.js'
import { addTabRow, deleteTabRow, editTabCell, editedSheets, isEdited, otherTabs, rowsOf, undoTabRows } from './lib/tabEdits.js'
import { undoMessage } from './lib/undoMessage.js'
import { groupName, previewOrder } from './lib/previewSort.js'
import { arrangeRows, insertRow, originalList, removeRow, setAddedCell } from './lib/rows.js'
import { positionFor } from './lib/focal.js'
import { isNoImage, usesNoImage } from './lib/noimage.js'
import { atOwnSize, onPlatform } from './lib/platforms.js'
// GRADIENT-OFF
// import { parseCss, redden } from './lib/gradient.js'
import { findImage } from './lib/template.js'
import { parseReference } from './lib/position.js'
import './App.css'

// Preview sizes from smallest to biggest, as − and + step through them. 0 is Default (fit),
// which for most sizes lands between 25% and 50% of real pixels.
const ZOOMS = [25, 0, 40, 50, 60, 75, 100]


// What each picker's × warns about before removing.
const REMOVALS = {
  images: {
    question: 'Are you sure you want to remove all images?',
    detail: 'Every added image is deleted from this browser, with its car marks and its positions that aren’t part of the feed. Your files on disk stay.',
    yes: 'Yes, remove images',
  },
  template: {
    question: 'Are you sure you want to remove the template?',
    detail: 'Previews no longer show its text and elements. Your edits and positions are kept.',
    yes: 'Yes, remove template',
  },
  feed: {
    question: 'Are you sure you want to remove the feed?',
    detail: 'Your edited cells, positions, added or deleted rows and tab choices for this feed are lost. Download the feed first to keep them.',
    yes: 'Yes, remove feed',
  },
  global: {
    question: 'Are you sure you want to remove the global file?',
    detail: 'The feed’s blank cells are no longer filled from it. Your own edits are kept.',
    yes: 'Yes, remove global',
  },
}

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
  const [checking, setChecking] = useState('') // which contrast check is open (see CHECKS)
  const [helpOpen, setHelpOpen] = useState(false)
  const [clearing, setClearing] = useState(false) // asking before Clear everything
  const [removing, setRemoving] = useState('') // which picker's × is asking (see REMOVALS)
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

  const globalData = useMemo(() => {
    try {
      return state.global ? readGlobal(state.global) : null
    } catch {
      return null
    }
  }, [state.global])
  // The file as uploaded, and then with its rows added or removed.
  const base = useMemo(() => {
    try {
      if (!state.feed) return null
      const parsed = parseFeed(state.feed)
      return { ...parsed, global: globalTab(globalData, parsed.sheet?.name, true) }
    } catch {
      return null
    }
  }, [state.feed, globalData])
  const feed = useMemo(() => base && arrangeRows(base, state.rowList), [base, state.rowList])
  // The workbook's tabs, for the Feed table. Only the one parsed above can be edited.
  const sheets = useMemo(() => (feed ? listSheets(state.feed) : []), [feed, state.feed])
  const otherSheet = sheets.find((sheet) => sheet.name === view.tableSheet && sheet.name !== feed.sheet.name)
  // The other tabs' rows, edited like the ad version's.
  const others = useMemo(
    () => (feed ? otherTabs(sheets, feed.sheet?.name, state.tabEdits) : [])
      .map((tab) => ({ ...tab, feed: { ...tab.feed, global: globalTab(globalData, tab.name) } })),
    [feed, sheets, state.tabEdits, globalData],
  )
  const otherTab = others.find((tab) => tab.name === otherSheet?.name)

  // What each preview can take from the other tabs, as edited. The ad version tab and its
  // download keep their own rows.
  const tabs = useMemo(
    () => (feed ? comboTabs(filledSheets(editedSheets(sheets, others), globalData), feed.sheet?.name) : []),
    [feed, sheets, others, globalData],
  )
  const previewRows = useMemo(
    () => (feed ? combineRows(inheritRows(feed, editRows(feed, state.content)), tabs, state.combination) : []),
    [feed, state.content, tabs, state.combination],
  )
  // The same rows and tabs as uploaded, for each preview's Before. Combination picks still apply.
  const uploadedRows = useMemo(
    () => (base ? combineRows(inheritRows(base, base.rows), comboTabs(filledSheets(sheets, globalData), base.sheet?.name), state.combination) : []),
    [base, sheets, state.combination, globalData],
  )

  // With a feed the previews are its rows; without one, every image on the sizes in the list.
  const set = feed ? 'feed' : 'sizes'
  const perSize = set !== 'feed' && view.imageMode === 'each'
  // A feed's rows go by the usual sizes; without one, every size in the list can be ticked.
  const presets = set === 'feed'
    ? SIZES.filter((size) => size.set === 'template')
    : [...SIZES, ...DISPLAY_SIZES, ...(state.customSizes ?? [])]
  const cards = set === 'feed'
    ? withUploaded(feedCards(state, images, previewRows, presets), state, images, uploadedRows, presets)
    : sizeCards(state, images, presets)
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
  // A row named for one platform is left out at another platform's size unless asked for.
  const otherRows = picked.filter((card) => !atOwnSize(card)).length
  const sizeCounts = {}
  for (const card of cards) {
    if (view.withOthers || atOwnSize(card)) sizeCounts[card.size.id] = (sizeCounts[card.size.id] ?? 0) + 1
  }
  // Feed previews can be narrowed to funnel stages, read from their Version Names.
  const stageList = set === 'feed' ? stageGroups(cards.map((card) => card.data.name)) : []
  const stages = activeStages(view.stages ?? [], stageList)
  const shown = picked
    .filter((card) => onStage(card.data?.name, stages))
    .filter((card) => !hidden.includes(card.versionId ?? ''))
    .filter((card) => view.withOthers || atOwnSize(card))
    .sort(previewOrder(sortBy))
  // One image is a single group, so its sizes sit side by side instead of one per heading.
  // Likewise one image per size, where each size has a single card.
  const together = only?.name ?? (perSize && sortBy === 'size' ? 'One image per size' : undefined)
  const groups = Map.groupBy(shown, (card) => together ?? groupName(card, sortBy))

  const combining = set === 'feed' && tabs.length > 0
  const picksOf = (card) => pickedOptions(tabs, state.combination?.[card.key])
  // One tab's option for the previews with these keys.
  const pick = (keys, tab, option) =>
    setState((s) => ({
      ...s,
      combination: { ...s.combination, ...Object.fromEntries(keys.map((key) => [key, { ...s.combination?.[key], [tab]: option }])) },
    }))
  const pickAll = (tab, option) => {
    const values = new Set(shown.map((card) => picksOf(card)[tab]))
    if (values.size > 1 && !window.confirm(`Replace the different ${tab} choices on ${shown.length} previews?`)) return
    pick(shown.map((card) => card.key), tab, option)
  }

  // Every uploaded picture a template field can name: logo, car, stickers and backgrounds.
  const uploads = useMemo(
    () => [...(state.assets ?? []), ...versions]
      .filter((item) => images[item.imageId])
      .map((item) => ({ name: item.name, url: images[item.imageId].url })),
    [state.assets, versions, images],
  )
  const assets = (state.assets ?? []).filter((item) => images[item.imageId])
  const wanted = feed ? missingAssets(previewRows.map((row) => row.data), uploads, template) : []

  // What the feed calls each added picture, listed under it in the Images menu.
  const named = feed ? [...previewRows.map((row) => row.data), ...tabs.flatMap((tab) => tab.options.flatMap((o) => Object.values(o.sizes)))] : []
  const backgroundPaths = usedPaths(named, versions, /^imgBackground$/i)
  const assetPaths = usedPaths(named, assets)
  const pathList = (paths = []) => paths.length > 0 && (
    <div className="used-paths">
      {paths.map((path) => (
        // Copying leaves the menu open, to check the next one.
        <button key={path} type="button" title={`${path}\nClick to copy`}
          onClick={(e) => { e.stopPropagation(); copyText(path, 'Path copied to clipboard.') }}>
          <span>{path}</span>
          <ClipboardDocumentIcon className="icon small" />
        </button>
      ))}
    </div>
  )

  // Keeps an image that isn't a background. One with the same name is replaced.
  const addAsset = async (file, as) => {
    setMessage('')
    try {
      const record = await add(file, true)
      const name = as ?? record.name
      const old = assets.find((item) => item.name === name)
      if (old) remove(old.imageId)
      setState((s) => ({ ...s, assets: [...(s.assets ?? []).filter((item) => item.name !== name), { id: crypto.randomUUID(), imageId: record.id, name }] }))
      return true
    } catch {
      setMessage(`Could not open ${file.name}. Use a JPG, PNG, WebP, AVIF or SVG image.`)
      return false
    }
  }
  const removeAsset = (item) => {
    if (!window.confirm(`Remove ${item.name}?`)) return
    remove(item.imageId)
    setState((s) => ({ ...s, assets: s.assets.filter((a) => a.id !== item.id) }))
  }
  const addMissingAsset = (file, name) => {
    const same = findImage(name, [{ name: file.name }])
    if (!same && !window.confirm(`The feed asks for ${name}.\n\nUse ${file.name} for it?`)) return
    addAsset(file, name)
  }
  const pictureOf = (keys, value) => cellPicture(keys, value, uploads, template)

  // `as` stands the file in for an image the feed names differently. `ask` opens the size choice.
  const addImages = async (files, as, ask = true) => {
    setMessage('')
    // By name, so a file added again takes its earlier copy's place.
    const known = new Map([...versions].reverse().map((version) => [version.name, version]))
    const replaced = []
    for (const file of files) {
      // A file the rows name as a logo, car or sticker is kept as that, not as a background.
      const named = (name) => findImage(name, [{ name: file.name }])
      if (!as && wanted.some(named) && !missing.some(named)) {
        await addAsset(file)
        continue
      }
      try {
        const record = await add(file)
        const name = as ?? record.name
        const old = known.get(name)
        // The same id, so its mark, positions and sizes stay with it.
        const version = { id: old?.id ?? crypto.randomUUID(), imageId: record.id, name }
        known.set(name, version)
        if (old) {
          remove(old.imageId)
          replaced.push(name)
        }
        setState((s) => ({ ...s, versions: old ? s.versions.map((v) => (v.id === old.id ? version : v)) : [...s.versions, version] }))
        // Only the first time: sizes already ticked are kept.
        if (ask && !view.chosenSizes.length) setChoosing(true)
      } catch {
        setMessage(`Could not open ${file.name}. Use a JPG, PNG, WebP or AVIF image.`)
      }
    }
    if (replaced.length) setMessage((last) => last || `Replaced ${replaced.length === 1 ? replaced[0] : `${replaced.length} images`}.`)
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

  const approveOne = (card) => {
    save([[card, card.after]])
    setProposal((p) => without(p, card.key))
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
      const changedTabs = others.filter(isEdited).map((tab) => tab.name)
      const losing = [count && `${count} edited rows`, state.rowList && 'added or deleted rows', changedTabs.length && `changes in ${changedTabs.join(', ')}`].filter(Boolean)
      if (losing.length && !window.confirm(`Replace the feed and discard your ${losing.join(' and ')}?`)) return
      setProposal({})
      setState((s) => ({ ...s, feed: next, rowList: null, rowHistory: [], feedMoved: {}, content: {}, combination: {}, tabEdits: {}, view: { ...s.view, tab: 'previews', tableSort: null, tableFilters: {}, tableSheet: '', sheetViews: {} } }))
      setMessage(`Loaded ${rows.length} rows from ${file.name}${sheet ? ` (sheet "${sheet.name}")` : ''}.`)
    } catch (error) {
      setMessage(`${file.name}: ${error.message}`)
    }
  }

  const addGlobal = async (file) => {
    try {
      const next = await loadFeedFile(file)
      const found = readGlobal(next)
      setState((s) => ({ ...s, global: next }))
      const unmatched = feed && !globalTab(found, feed.sheet?.name, true) && !others.some((tab) => globalTab(found, tab.name))
      setMessage(unmatched ? `Loaded ${file.name}, but none of its tabs match the feed’s.` : `Loaded ${file.name}: it fills the feed’s blank cells.`)
    } catch (error) {
      setMessage(`${file.name}: ${error.message}`)
    }
  }

  const downloadFeed = () => {
    try {
      const { name, blob } = updatedFeed(state.feed, feed, state.feedMoved, rowShades, state.content, others.filter(isEdited))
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
    setClearing(false)
    clear()
    clearTemplate()
    setProposal({})
    setState(initial())
    setMessage('')
  }

  // The × on a picker, after its warning.
  const removeLoaded = (key) => {
    setRemoving('')
    setProposal({})
    setMessage('')
    if (key === 'images') {
      clear()
      setState((s) => ({ ...s, versions: [], assets: [], moved: {}, marks: {}, sizeImages: {} }))
    } else if (key === 'template') {
      clearTemplate()
    } else if (key === 'feed') {
      setState((s) => ({ ...s, feed: null, rowList: null, rowHistory: [], feedMoved: {}, content: {}, combination: {}, tabEdits: {}, view: { ...s.view, tab: 'previews', tableSort: null, tableFilters: {}, tableSheet: '', sheetViews: {} } }))
    } else {
      setState((s) => ({ ...s, global: null }))
    }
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
    const target = inheritRows(feed, editRows(feed, state.content)).find((row) => row.key === key)
    const blank = usesNoImage(target.data, view.hideNoImageRowsIn ?? [])
    const picks = view.tablePlatforms ?? []
    const offPlatform = picks.length > 0 && !onPlatform({ data: target.data, size: target }, picks)
    setView({ tab: 'table', tableSheet: '', ...(body.length ? {} : { tableFilters: {} }), ...(blank ? { hideNoImageRowsIn: [] } : {}), ...(offPlatform ? { tablePlatforms: [] } : {}), ...(onStage(target.data.name, view.tableStages ?? []) ? {} : { tableStages: [] }) })
  }

  // The other way round: opens Previews at a table row's banner, showing it if it was filtered out.
  const viewInPreviews = (key) => {
    const row = inheritRows(feed, editRows(feed, state.content)).find((r) => r.key === key)
    const size = `${row.width}x${row.height}`
    const ticked = view.chosenSizes.includes(size)
    const image = findImage(row.data.imgBackground, state.versions)
    const hiddenByImage = hidden.includes(image?.id ?? '')
    setSpot(key)
    setView({
      tab: 'previews',
      ...(ticked ? {} : { chosenSizes: [...view.chosenSizes, size] }),
      ...(atOwnSize({ data: row.data, size: row }) ? {} : { withOthers: true }),
      ...(onStage(row.data.name, view.stages ?? []) ? {} : { stages: [] }),
      ...(hiddenByImage ? { hiddenImages: hidden.filter((id) => id !== (image?.id ?? '')) } : {}),
    })
    if (!ticked) notify({ text: `Ticked ${size} under Sizes so this preview shows.`, ms: 4000 })
  }

  // Saves one other tab's edits. `change` may throw if it would leave no row with a size.
  const changeTab = (tab, change) => {
    let next
    try {
      next = change(tab)
    } catch {
      setMessage(`The ${tab.name} tab needs at least one row with a size.`)
      return
    }
    const { content, rowList, rowHistory } = next
    setState((s) => ({ ...s, tabEdits: { ...s.tabEdits, [tab.name]: { content, rowList, rowHistory } } }))
  }
  const addToTab = (tab, index, copy) => {
    const id = crypto.randomUUID()
    changeTab(tab, (t) => addTabRow(t, index, copy, id))
    return `added:${id}`
  }
  const undoTabEdit = (tab, key) => {
    const { index, n } = tab.feed.rows.find((row) => row.key === key)
    const edited = applyEdits(tab.feed, {}, {}, tab.content).table
    changeTab(tab, (t) => ({ ...t, content: without(t.content, key) }))
    notify({ text: undoMessage(n, edited[tab.feed.header], edited[index], tab.feed.table[index]), ms: 6000 })
  }
  // The eye beside an option's row: the first preview of that size using the option.
  const viewOption = (tab, key) => {
    const row = rowsOf(tab).find((r) => r.key === key)
    const user = previewRows.find((r) => r.width === row.width && r.height === row.height
      && pickedOptions(tabs, state.combination?.[r.key])[tab.name] === row.data.name)
    if (user) viewInPreviews(user.key)
    else notify({ text: `No ${row.width}x${row.height} preview uses ${tab.name} “${row.data.name ?? ''}” yet. Choose it on a preview first.`, ms: 5000 })
  }
  const tabView = (name) => view.sheetViews[name] ?? {}
  const setTabView = (name, change) =>
    setView({ sheetViews: { ...view.sheetViews, [name]: { ...view.sheetViews[name], ...change } } })

  const editCard = cards.find((card) => card.key === editing)
  const editRow = editCard?.data && inheritRows(feed, feed.rows.filter((row) => row.key === editing))[0]
  const config = template?.config ?? {}
  // `fields` are the ids the pop-up showed; cells typed into the table elsewhere are kept.
  const saveContent = (values, fields) => {
    setState((s) => {
      const kept = fields ? Object.entries(s.content[editing] ?? {}).filter(([id]) => !fields.includes(id)) : []
      const row = !editing.startsWith('added:') && feed?.rows.find((r) => r.key === editing)
      // Clearing a value the global file fills leaves the cell as the file has it.
      const changes = Object.entries(values).filter(([id, value]) => !row || value !== (feed.table[row.index][id] ?? ''))
      const next = { ...Object.fromEntries(kept), ...(row ? Object.fromEntries(changes) : values) }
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
  const pasted = (edits) => notify({ text: `Pasted into ${edits.length} ${edits.length === 1 ? 'cell' : 'cells'}.` })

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
    loaded: { images: versions.length > 0, template: Boolean(template), feed: Boolean(feed), global: Boolean(globalData) },
    onImages: addImages, onTemplate: addTemplate,
    onFeed: addFeed, onGlobal: addGlobal,
    removable: { images: versions.length > 0 || assets.length > 0, template: Boolean(template), feed: Boolean(state.feed), global: Boolean(state.global) },
    onRemove: setRemoving,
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
    global: globalData && state.global.name,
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
    onCopyText: (text) => copyText(text, 'Reporting label copied to clipboard.'),
    template,
    guides: view.guides,
    uploads,
    mark: state.marks[card.versionId],
    showMark: view.showMark,
    onChange: (position) => move(card, position),
    onReset: () => reset(card),
    // Drops one edited cell, so it goes back to what the files say.
    onResetCell: (id) => setState((s) => {
      const cells = without(s.content[card.key], id)
      return { ...s, content: Object.keys(cells).length ? { ...s.content, [card.key]: cells } : without(s.content, card.key) }
    }),
  })

  // One line per image, and one per image the feed still needs.
  const files = (
    <ul className="files">
      {listed.length > 0 && <li className="files-heading">Backgrounds <span>{listed.length}</span></li>}
      {listed.map((version) => (
        <Summary key={version.id} version={version} image={images[version.imageId]}
          cards={picked.filter((c) => c.versionId === version.id)}
          noSizes={!pickedCount}
          selected={!hidden.includes(version.id)}
          onToggle={() => setView({
            hiddenImages: hidden.includes(version.id) ? hidden.filter((id) => id !== version.id) : [...hidden, version.id],
          })}
          onOnly={() => setView({ hiddenImages: imageChoices.filter((c) => c.id !== version.id).map((c) => c.id) })}
          onMark={() => setMarking(version.id)}
          onRemove={() => removeVersion(version)} onMessage={setMessage} onCopy={copyText}
          paths={feed && (pathList(backgroundPaths.get(version.id)) || <p className="used-paths">Not named in the feed</p>)} />
      ))}
      {missing.length > 0 && <li className="files-heading">Missing <span className="missing-count">{missing.length}</span></li>}
      {missing.map((name) => (
        <MissingFile key={name} name={name} onFile={(file) => addMissing(file, name)} />
      ))}
      {(assets.length > 0 || wanted.length > 0) && <li className="files-heading">Logo, car and stickers <span>{assets.length + wanted.length}</span></li>}
      {assets.map((item) => (
        <li key={item.id} className="asset">
          <img src={images[item.imageId].url} alt="" />
          <span className="file-name" title={item.name}>{item.name}</span>
          <button type="button" className="asset-remove" aria-label={`Remove ${item.name}`} title="Remove" onClick={() => removeAsset(item)}>
            <TrashIcon className="icon small" />
          </button>
          {pathList(assetPaths.get(item.id))}
        </li>
      ))}
      {wanted.map((name) => (
        <MissingFile key={name} name={name} onFile={(file) => addMissingAsset(file, name)} />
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
        <button type="button" className="btn clear-all" onClick={() => setClearing(true)}>
          <TrashIcon className="icon small" />Clear everything
        </button>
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
            {/* Each guide is its own on/off button, so none is hidden in a menu. The app's own
                marks are kept apart from the guides the template draws. */}
            <div className="boxed">
              {[
                ['App guides', [
                  ['Yellow line', StopIcon, view.carArea, (on) => setView({ carArea: on }), 'yellow'],
                  ['Car box / point', MapPinIcon, view.showMark, (on) => setView({ showMark: on })],
                ]],
                ['Template guides', template
                  ? [['safe', 'safeZoneGuide', ShieldCheckIcon], ['car', 'Car guide', TruckIcon], ['grid', 'Grid', Squares2X2Icon]]
                    .map(([key, text, Icon]) => [text, Icon, view.guides[key], (on) => setView({ guides: { ...view.guides, [key]: on } })])
                  : []],
              ].filter(([, buttons]) => buttons.length > 0).map(([group, buttons]) => (
                <div key={group} className="sort-by">
                  <span aria-hidden="true">{group}:</span>
                  <div className="zoom guide-toggles" role="group" aria-label={group}>
                    {buttons.map(([text, Icon, on, change, tone]) => (
                      <button key={text} type="button" className={tone} aria-pressed={on} aria-label={text}
                        title={`${text}: ${on ? 'on' : 'off'}`} onClick={() => change(!on)}>
                        <Icon className="icon" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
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
            <button type="button" className="pill primary" disabled={!feedEdits && !state.rowList && !others.some(isEdited)} onClick={downloadFeed}>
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

      {checking && feed && template && (
        <ContrastDialog key={checking} check={CHECKS[checking]}
          cards={cards.filter((card) => view.withOthers || atOwnSize(card))} template={template}
          uploads={uploads} onClose={() => setChecking('')}
          onView={(key) => { setChecking(''); viewInFeed(key) }}
          onApply={(rows) => {
            const { field } = CHECKS[checking]
            const column = feed.table[feed.header].findIndex((name) => String(name ?? '').trim().toLowerCase() === field.toLowerCase())
            setChecking('')
            if (column < 0) {
              setMessage(`This feed has no ${field} column, so nothing was changed.`)
              return
            }
            for (const [key, shadow] of rows) editCell(key, column, shadow)
            notify({ text: `Set ${field} on ${rows.length} ${rows.length === 1 ? 'row' : 'rows'}.`, ms: 5000 })
          }} />
      )}

      {message && <p className="status" role="status">{message}</p>}

      {!starting && (
      <>
      <p className="status loaded">
        <strong>Template:</strong> {template ? template.name : 'none'} · <strong>Feed:</strong>{' '}
        {feed ? <>{state.feed.name} <span className="row-count">({feed.rows.length} rows)</span></> : 'none'}
        {globalData && <> · <strong>Global:</strong> {state.global.name}</>}
        {stillNeeded.length > 0 && <span className="still-needed"> · Still to add for your route: {stillNeeded.join(', ')}</span>}
      </p>
      {/* What is shown: under the line saying what is loaded. */}
      {!showTable && (
        <div className="filters">
          {/* What narrows the previews, enclosed together. */}
          <div className="filter-group" role="group" aria-label="Filter previews">
            <SizeMenu sizes={sizes} chosen={chosen} onTick={tickSizes} counts={sizeCounts} others={otherRows}
              onMore={() => setChoosing(true)}
              withOthers={view.withOthers} onWithOthers={set === 'feed' ? (withOthers) => setView({ withOthers }) : undefined} />
            <StageMenu groups={stageList} chosen={stages} onChange={(next) => setView({ stages: next })} />
            <Menu align="left" label={<>
              Images: {!listed.length ? 'none' : !imageFilter ? 'All' : !shownFiles ? 'none' : `${shownFiles} of ${listed.length}`}
              {missing.length + wanted.length > 0 && <span className="missing-count">{missing.length + wanted.length} missing</span>}
            </>}>
              <div className="files-menu">
                <div className="files-top">
                  {imageChoices.length > 0 && (
                    <label className="check all-images">
                      <input type="checkbox" checked={!imageFilter}
                        ref={(box) => { if (box) box.indeterminate = imageFilter && ticked.length > 0 }}
                        onChange={() => setView({ hiddenImages: imageFilter ? [] : imageChoices.map((choice) => choice.id) })} />
                      Select all
                    </label>
                  )}
                  <label className="btn upload file">
                    <ArrowUpTrayIcon className="icon small" />Upload images
                    <input type="file" accept="image/*" multiple onChange={pickFiles((files) => addImages(files))} />
                  </label>
                </div>
                {!listed.length && !missing.length && !assets.length && !wanted.length && <p className="menu-note">No images yet.</p>}
                {files}
              </div>
            </Menu>
          </div>
          {combining && (
            <div className="set-all-button">
              <Combination tabs={tabs} picks={shown.map(picksOf)} onSetAll={pickAll} />
            </div>
          )}
          {set === 'feed' && template && (
            <div className="boxed" role="group" aria-label="Readability checks">
              <span aria-hidden="true">Readability:</span>
              {Object.entries(CHECKS).map(([id, check]) => (
                <button key={id} type="button" className="pill" onClick={() => setChecking(id)}>{check.title}</button>
              ))}
            </div>
          )}
        </div>
      )}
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

      {showTable && otherTab ? (
        // The same table as the ad version, over this tab's own rows, edits and view.
        <FeedTable key={otherTab.name} tab={otherTab.name} feed={otherTab.feed} moved={{}} gradients={rowShades}
          content={otherTab.content}
          onEdit={(key, column, value) => changeTab(otherTab, (t) => editTabCell(t, key, column, value))}
          config={template?.config ?? {}}
          onAdd={(index, copy) => addToTab(otherTab, index, copy)}
          onDelete={(index) => changeTab(otherTab, (t) => deleteTabRow(t, index))}
          onUndoRows={() => changeTab(otherTab, undoTabRows)} undoCount={otherTab.rowHistory.length}
          jump={null} onJumped={() => {}} onPreview={(key) => viewOption(otherTab, key)}
          rowHeight={view.rowHeight}
          widths={view.columnWidths} onWidths={(columnWidths) => setView({ columnWidths })}
          frozen={view.frozenColumns} onFrozen={(frozenColumns) => setView({ frozenColumns })}
          hidden={tabView(otherTab.name).hidden ?? []} onHidden={(hidden) => setTabView(otherTab.name, { hidden })}
          sort={tabView(otherTab.name).sort ?? null} filters={tabView(otherTab.name).filters ?? {}}
          onView={(next) => setTabView(otherTab.name, {
            ...('tableSort' in next && { sort: next.tableSort }),
            ...('tableFilters' in next && { filters: next.tableFilters }),
            ...('hideNoImageRowsIn' in next && { hideNoImage: next.hideNoImageRowsIn }),
          })}
          onContent={(content) => changeTab(otherTab, (t) => ({ ...t, content }))}
          hideNoImage={tabView(otherTab.name).hideNoImage ?? []} platforms={[]}
          noImagePath={view.noImagePath ?? ''} onNoImagePath={(noImagePath) => setView({ noImagePath })}
          onReset={(key) => undoTabEdit(otherTab, key)} pictureOf={pictureOf}
          onPaste={(edits) => {
            changeTab(otherTab, (t) => edits.reduce((next, e) => editTabCell(next, e.key, e.column, e.value), t))
            pasted(edits)
          }} />
      ) : showTable && otherSheet ? (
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
          platforms={view.tablePlatforms ?? []}
          stages={view.tableStages ?? []}
          noImagePath={view.noImagePath ?? ''} onNoImagePath={(noImagePath) => setView({ noImagePath })}
          onReset={undoEdit} pictureOf={pictureOf}
          onPaste={(edits) => {
            for (const e of edits) editCell(e.key, e.column, e.value)
            pasted(edits)
          }} />
      ) : (
        <>
      {sizes.length > 0 && !pickedCount && (
        <div className="no-sizes">
          <p>No sizes selected yet.</p>
          <button type="button" className="btn btn-primary" onClick={() => setChoosing(true)}>Select sizes</button>
        </div>
      )}
      {pickedCount > 0 && picked.length > 0 && !shown.length && (
        <p>{imageFilter ? 'No previews use the ticked images.' : 'No previews for the ticked stages and sizes. Sizes also has “Include rows at another platform’s size”.'}</p>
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
                combo={combining ? { tabs, picks: picksOf(card) } : undefined}
                onPick={(tab, option) => pick([card.key], tab, option)}
                needs={card.data ? missingAssets([card.data], uploads, template) : undefined}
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
    {removing && (
      <ConfirmDialog
        {...REMOVALS[removing]}
        onCancel={() => setRemoving('')}
        onYes={() => removeLoaded(removing)}
      />
    )}
    {clearing && (
      <ConfirmDialog
        question="Are you sure you want to clear everything?"
        detail="Every image, template, feed and position saved in this browser is deleted. This can’t be undone."
        yes="Yes, clear everything"
        onCancel={() => setClearing(false)}
        onYes={clearAll}
      />
    )}
    {choosing && !starting && sizes.length > 0 && (
      <SizeDialog
        sizes={sizes}
        chosen={view.chosenSizes}
        onAdd={set === 'feed' ? undefined : (size) => setState((s) => ({ ...s, customSizes: [...(s.customSizes ?? []), size] }))}
        onRemove={set === 'feed' ? undefined : (id) => setState((s) => ({
          ...s,
          customSizes: (s.customSizes ?? []).filter((size) => size.id !== id),
          view: { ...s.view, chosenSizes: s.view.chosenSizes.filter((other) => other !== id) },
        }))}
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
      <ProposalDialog cards={waiting} cardProps={cardProps} onApprove={approve} onApproveOne={approveOne} onDiscard={() => setProposal({})} />
    )}
    </div>
  )
}
