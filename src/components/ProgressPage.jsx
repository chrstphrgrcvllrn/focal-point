import { ArrowLeftIcon, ArrowPathIcon, CheckIcon } from '@heroicons/react/24/outline'
import { useEffect, useState } from 'react'
import '../App.css'
import { PARTS } from '../data/progressSteps.js'
import { current, empty, KEY, loadProgress, setMark, STATUSES, withoutParts } from '../lib/progress.js'
import { loadState } from '../lib/storage.js'
import ConfirmDialog from './ConfirmDialog.jsx'
import WorkingBadge, { DotGlobe } from './WorkingBadge.jsx'

const DESIGN_PARTS = ['build', 'sizes']
const time = (at) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

// Its own page: where the agent is in the prompt. The agent marks the steps; nothing is read from
// the other pages. A change in one tab shows in the others at once.
export default function ProgressPage() {
  const [theme] = useState(() => loadState()?.view?.theme
    || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
  const [state, setState] = useState(() => loadProgress())
  const [asking, setAsking] = useState(null) // 'design' or 'all', while a reset is confirmed
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.title = 'Progress · Focal point'
  }, [theme])

  useEffect(() => {
    const read = (event) => (event.key === KEY || event.key === null) && setState(loadProgress())
    window.addEventListener('storage', read)
    return () => window.removeEventListener('storage', read)
  }, [])

  const save = (next) => {
    setState(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }
  const mark = (id, status) => save({ ...state, marks: setMark(state.marks, id, status, Date.now()) })
  const reset = () => {
    save(asking === 'all' ? empty : { design: '', marks: withoutParts(state.marks, DESIGN_PARTS) })
    setAsking(null)
  }

  const finished = (part) =>
    part.steps.filter((_, i) => ['done', 'skipped'].includes(state.marks[`${part.id}.${i + 1}`]?.status)).length
  const at = current(state.marks)
  const [partId, number] = at ? at[0].split('.') : []
  const part = PARTS.find((p) => p.id === partId)
  const home = window.location.pathname.replace(/progress\/?$/, '')

  return (
    <div className="page">
      <div className="panel progress">
        <header className="cropping-head">
          <h1>Progress</h1>
          <a href={home}><ArrowLeftIcon className="icon small" />Main page</a>
          <a href={`${home}cropping`}>Cropping</a>
        </header>

        <div className={`progress-now ${at ? at[1].status : ''}`} role="status">
          {part ? (
            <>
              {at[1].status === 'waiting' ? <strong>Waiting for you</strong> : <WorkingBadge>Agent working...</WorkingBadge>}
              <span>{part.title}, step {number}: {part.steps[number - 1]}</span>
              <small>since {time(at[1].at)}{state.design && DESIGN_PARTS.includes(partId) ? ` · ${state.design}` : ''}</small>
            </>
          ) : (
            <span>No step is marked as current.</span>
          )}
        </div>
        {failed && <p className="bad">Could not save: the browser’s storage is full or blocked.</p>}

        {PARTS.map((p) => (
          <section key={p.id} aria-label={p.title}>
            <h2>{p.title} <small>{finished(p)} of {p.steps.length} · {p.note}</small></h2>
            {p.id === 'build' && (
              <div className="progress-design">
                <label>
                  Design
                  <input value={state.design} placeholder="Name of the design in work"
                    onChange={(e) => save({ ...state, design: e.target.value })} />
                </label>
                <button type="button" className="pill" onClick={() => setAsking('design')}>
                  <ArrowPathIcon className="icon small" />Reset Part 2 for the next design
                </button>
              </div>
            )}
            <ol>
              {p.steps.map((text, i) => {
                const id = `${p.id}.${i + 1}`
                const marked = state.marks[id]
                return (
                  <li key={id} className={marked?.status} aria-current={at?.[0] === id ? 'step' : undefined}>
                    <b>
                      {marked?.status === 'done' ? <CheckIcon className="icon small" aria-label={`Step ${i + 1}`} />
                        : marked?.status === 'now' ? <DotGlobe /> : i + 1}
                    </b>
                    <span>{text}</span>
                    <small>{marked ? time(marked.at) : ''}</small>
                    <div role="group" aria-label={`${p.title}, step ${i + 1}`}>
                      {STATUSES.map(([status, label]) => (
                        <button key={status} type="button" aria-pressed={marked?.status === status}
                          className={status === 'now' && marked?.status === 'now' ? 'working' : undefined}
                          onClick={() => mark(id, status)}>
                          {status === 'now' && marked?.status === 'now'
                            ? <><DotGlobe /><span className="working-text">{label}</span></> : label}
                        </button>
                      ))}
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        ))}

        <button type="button" className="pill progress-reset" onClick={() => setAsking('all')}>
          <ArrowPathIcon className="icon small" />Reset the whole checklist
        </button>
        {asking && (
          <ConfirmDialog yes="Yes, reset" onYes={reset} onCancel={() => setAsking(null)}
            question={asking === 'all' ? 'Reset the whole checklist?' : 'Reset Part 2 for the next design?'}
            detail="Only the marks on this page are cleared. Your images, feed and positions stay." />
        )}
      </div>
    </div>
  )
}
