import { ArrowLeftIcon, ArrowUpTrayIcon, ClipboardDocumentIcon, TrashIcon } from '@heroicons/react/24/outline'
import { useCallback, useEffect, useState } from 'react'
import '../App.css'
import { SIZES } from '../data/presets.js'
import { useImages } from '../hooks/useImages.js'
import { useTemplate } from '../hooks/useTemplate.js'
import { sizeCards, withPosition } from '../lib/cards.js'
import { croppingPrompt } from '../lib/croppingPrompt.js'
import { feedPrompt } from '../lib/feedPrompt.js'
import { addStep, finalStep, nameStep, removeLatestStep, stepsOf } from '../lib/croppingSteps.js'
import { combine, describe, extendedSize, needsExtension } from '../lib/extension.js'
import { positionFor } from '../lib/focal.js'
import { croppingImages, loadCropping, loadState, saveCropping } from '../lib/storage.js'
import BeforeAfter from './BeforeAfter.jsx'
import Card from './Card.jsx'
import CroppingTable from './CroppingTable.jsx'
import MarkDialog from './MarkDialog.jsx'
import ProposalDialog from './ProposalDialog.jsx'
import SizeMenu from './SizeMenu.jsx'
import Toast from './Toast.jsx'

// Its own page: images and positions are kept apart from the main page's. Only the template and the
// ticked sizes are read from there, and nothing is written back.
const initial = { versions: [], moved: {}, marks: {}, sizes: null, tab: 'sizes', proposal: {}, paths: '' }

const without = (object, key) => {
  const { [key]: _, ...rest } = object
  return rest
}

function useCroppingState(onError) {
  const [state, setState] = useState(() => ({ ...initial, ...loadCropping() }))
  useEffect(() => {
    if (!saveCropping(state)) onError('Settings could not be saved. Browser storage may be full or blocked.')
  }, [state, onError])
  return [state, setState]
}

export default function CroppingPage() {
  const [main] = useState(() => loadState()?.view ?? {})
  const [message, setMessage] = useState('')
  const [state, setState] = useCroppingState(setMessage)
  const [toast, setToast] = useState(null)
  const [marking, setMarking] = useState(null) // versionId whose car is being marked
  const { images, add, remove, clear } = useImages(setMessage, croppingImages)
  // Card key -> position awaiting approval. Saved too, so a refresh brings the pop-up back.
  const { proposal } = state
  const setProposal = (next) =>
    setState((s) => ({ ...s, proposal: typeof next === 'function' ? next(s.proposal) : next }))
  const { template } = useTemplate(setMessage)
  const closeToast = useCallback(() => setToast(null), [])

  const theme = main.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.title = 'Cropping · Focal point'
  }, [theme])

  const chosen = new Set(state.sizes ?? main.chosenSizes ?? [])
  const presets = SIZES.filter((size) => chosen.has(size.id))
  const versions = state.versions.filter((version) => images[version.imageId])
  // Each design that has a final file, showing that file.
  const finals = versions.flatMap((version) => {
    const final = finalStep(stepsOf(version))
    return final && images[final.imageId] ? [{ ...version, imageId: final.imageId, file: final.name }] : []
  })
  const cards = sizeCards({ ...state, versions: finals, refs: [], content: {} }, images, presets)
  const waiting = cards
    .filter((card) => proposal[card.key])
    .map((card) => withPosition({ ...card, before: card.after, proposed: true }, proposal[card.key]))
  const tickSizes = (ids, on) =>
    setState((s) => ({ ...s, sizes: on ? [...new Set([...chosen, ...ids])] : [...chosen].filter((id) => !ids.includes(id)) }))

  const addImages = async (files) => {
    setMessage('')
    for (const file of files) {
      try {
        const record = await add(file)
        setState((s) => ({ ...s, versions: [...s.versions, { id: crypto.randomUUID(), imageId: record.id, name: record.name }] }))
      } catch {
        setMessage(`Could not open ${file.name}. Use a JPG, PNG, WebP or AVIF image; export a PSD first.`)
      }
    }
  }
  const addVersion = async (version, file) => {
    setMessage('')
    try {
      const record = await add(file)
      setState((s) => addStep(s, version.id, record, images))
      setProposal({})
    } catch {
      setMessage(`Could not open ${file.name}. Use a JPG, PNG, WebP or AVIF image; export a PSD first.`)
    }
  }
  const removeLatest = (version) => {
    if (!window.confirm(`Remove the latest version of ${version.name}?`)) return
    remove(stepsOf(version).at(-1).imageId)
    setState((s) => removeLatestStep(s, version.id, images))
    setProposal({})
  }
  const removeVersion = (version) => {
    if (!window.confirm(`Remove ${version.name} and all its versions?`)) return
    for (const step of stepsOf(version)) remove(step.imageId)
    setState((s) => ({ ...s, versions: s.versions.filter((v) => v.id !== version.id), moved: without(s.moved, version.id) }))
  }

  // Nothing on this page is removed except here and by the bins.
  const clearAll = () => {
    if (!window.confirm('Delete every image, version and position on the cropping page?')) return
    clear()
    setState(initial)
    setMessage('')
  }

  const save = (list) =>
    setState((s) => {
      const moved = { ...s.moved }
      for (const [card, position] of list) moved[card.versionId] = { ...moved[card.versionId], [card.size.id]: position }
      return { ...s, moved }
    })
  // While a card is proposed, adjustments change the proposal, not the saved position.
  const move = (card, position) =>
    card.proposed ? setProposal((p) => ({ ...p, [card.key]: position })) : save([[card, position]])
  const reset = (card) =>
    card.proposed
      ? setProposal((p) => without(p, card.key))
      : setState((s) => ({ ...s, moved: { ...s.moved, [card.versionId]: without(s.moved[card.versionId] ?? {}, card.size.id) } }))
  const propose = (versionId, mark) => {
    setProposal(Object.fromEntries(cards
      .filter((card) => card.versionId === versionId)
      .map((card) => [card.key, positionFor(card.image, card.box, card.size, mark, card.after)])))
    setState((s) => ({ ...s, marks: { ...s.marks, [versionId]: mark } }))
    setMarking(null)
  }

  const copy = async (text, done) => {
    try {
      await navigator.clipboard.writeText(text)
      setToast((last) => ({ id: (last?.id ?? 0) + 1, text: done }))
    } catch {
      setToast((last) => ({ id: (last?.id ?? 0) + 1, text: 'Could not copy: the browser blocked clipboard access.', failed: true }))
    }
  }

  const cardProps = (card) => ({
    step: 10,
    showCss: true,
    onCopyCss: (css) => copy(css, 'CSS copied to clipboard.'),
    template,
    guides: { safe: true, car: false, grid: false },
    mark: state.marks[card.versionId],
    showMark: true,
    onChange: (position) => move(card, position),
    onReset: () => reset(card),
  })
  const marked = finals.find((version) => version.id === marking)
  const home = window.location.pathname.replace(/cropping\/?$/, '')

  return (
    <div className="page">
      <div className="panel afteronly">
        <header className="cropping-head">
          <h1>Cropping</h1>
          <a href={home}><ArrowLeftIcon className="icon small" />Main page</a>
          <a href={`${home}progress`}>Progress</a>
        </header>
        <p className="status loaded">
          <strong>Template:</strong> {template ? template.name : 'none (choose it on the main page, then refresh here)'}
        </p>
        <div className="filters">
          <label className="pill cropping-add">
            <ArrowUpTrayIcon className="icon small" />Add images
            <input type="file" accept="image/*" multiple
              onChange={(e) => { addImages([...e.target.files]); e.target.value = '' }} />
          </label>
          <SizeMenu sizes={SIZES} chosen={chosen} onTick={tickSizes}
            counts={Object.fromEntries(presets.map((size) => [size.id, finals.length]))} />
          {state.sizes && (
            <button type="button" className="pill" onClick={() => setState((s) => ({ ...s, sizes: null }))}>
              Use main page’s sizes
            </button>
          )}
          <button type="button" className="pill" onClick={() => copy(croppingPrompt, 'Cropping prompt copied.')}>
            <ClipboardDocumentIcon className="icon small" />Copy prompt
          </button>
          <button type="button" className="pill" onClick={() => copy(feedPrompt, 'Feed prompt copied.')}>
            <ClipboardDocumentIcon className="icon small" />Copy feed prompt
          </button>
          <button type="button" className="pill cropping-clear" disabled={!state.versions.length} onClick={clearAll}>
            <TrashIcon className="icon small" />Clear
          </button>
        </div>
        <details className="cropping">
          <summary>Read the prompt for the AI agent</summary>
          <pre>{croppingPrompt}</pre>
        </details>
        <details className="cropping">
          <summary>Read the feed prompt: matrix to checked rows</summary>
          <pre>{feedPrompt}</pre>
        </details>
        {message && <p className="status" role="status">{message}</p>}
        <nav className="tabs">
          {[['sizes', 'Sizes'], ['compare', 'Before and after'], ['table', 'Table']].map(([id, text]) => (
            <button key={id} type="button" aria-pressed={state.tab === id} onClick={() => setState((s) => ({ ...s, tab: id }))}>
              {text}
            </button>
          ))}
        </nav>
        {!versions.length && <p>Add an image to see it on your sizes.</p>}
        {state.tab === 'sizes' && versions.length > 0 && !presets.length && <p>No sizes selected. Tick them under Sizes.</p>}

        {state.tab === 'table' && (
          <CroppingTable cards={cards} designs={finals}
            paths={state.paths} onPaths={(paths) => setState((s) => ({ ...s, paths }))}
            onCopy={(css) => copy(css, 'CSS copied to clipboard.')} />
        )}
        {state.tab !== 'table' && versions.map((version) => {
          const list = cards.filter((card) => card.versionId === version.id)
          const final = finals.find((f) => f.id === version.id)
          const image = images[(final ?? version).imageId]
          const total = combine(list.map((card) => card.extension))
          const target = extendedSize(image, total)
          const steps = stepsOf(version)
          return (
            <section key={version.id}>
              <h2 className="cropping-image">
                {version.name} <span>{steps.length} {steps.length === 1 ? 'version' : 'versions'} · {image.width}×{image.height}</span>
                <label className="pill cropping-add">
                  <ArrowUpTrayIcon className="icon small" />Add new version
                  <input type="file" accept="image/*" aria-label={`Add a new version of ${version.name}`}
                    onChange={(e) => { if (e.target.files[0]) addVersion(version, e.target.files[0]); e.target.value = '' }} />
                </label>
                {steps.length > 1 && (
                  <button type="button" onClick={() => removeLatest(version)}>Remove latest version</button>
                )}
                <button type="button" aria-label={`Remove ${version.name}`} title="Remove" onClick={() => removeVersion(version)}>
                  <TrashIcon className="icon small" />
                </button>
              </h2>
              {state.tab === 'compare' ? <BeforeAfter steps={steps} images={images}
                onName={(index, stage) => setState((s) => nameStep(s, version.id, index, stage))} /> : (
                <>
                  {final ? <p>Showing <b>{final.file}</b></p>
                    : <p>No final file yet. Sizes only uses files named final.jpg, final_v2.jpg and so on.</p>}
                  {list.length > 0 && (needsExtension(total)
                    ? <p className="bad">Needs more image: {describe(total)}. New size: {target.width}×{target.height}.</p>
                    : <p className="status-badge ok">Enough for the ticked sizes</p>)}
                  <div className="group wrap">
                    {list.map((card) => (
                      <Card key={card.key} card={card} {...cardProps(card)} onMark={() => setMarking(version.id)} />
                    ))}
                  </div>
                </>
              )}
            </section>
          )
        })}
      </div>

      {marked && (
        <MarkDialog image={images[marked.imageId]} name={marked.name} initial={state.marks[marked.id]}
          onCancel={() => setMarking(null)} onPreview={(mark) => propose(marked.id, mark)} />
      )}
      {waiting.length > 0 && (
        <ProposalDialog cards={waiting} cardProps={cardProps}
          onApprove={() => { save(waiting.map((card) => [card, card.after])); setProposal({}) }}
          onApproveOne={(card) => { save([[card, card.after]]); setProposal((p) => without(p, card.key)) }}
          onDiscard={() => setProposal({})} />
      )}
      <Toast toast={toast} onDone={closeToast} />
    </div>
  )
}
