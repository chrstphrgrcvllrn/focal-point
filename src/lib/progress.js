// Marks on the progress checklist: { "build.2": { status, at } }. Kept in this browser only.
export const KEY = 'focal-point:progress:v1'
export const STATUSES = [['now', 'Now'], ['waiting', 'Waiting for me'], ['done', 'Done'], ['skipped', 'Skipped']]
export const empty = { marks: {}, design: '' }

const CURRENT = ['now', 'waiting']

// Pressing a step's status again clears it. Only one step is "now" or "waiting" at a time; the one
// that was is left unmarked, not assumed done.
export function setMark(marks, id, status, at) {
  const next = { ...marks }
  if (next[id]?.status === status) {
    delete next[id]
    return next
  }
  if (CURRENT.includes(status)) {
    for (const [key, mark] of Object.entries(next)) {
      if (CURRENT.includes(mark.status)) delete next[key]
    }
  }
  next[id] = { status, at }
  return next
}

export const current = (marks) => Object.entries(marks).find(([, mark]) => CURRENT.includes(mark.status))

export const withoutParts = (marks, parts) =>
  Object.fromEntries(Object.entries(marks).filter(([id]) => !parts.includes(id.split('.')[0])))

export function loadProgress(storage = localStorage) {
  try {
    return { ...empty, ...JSON.parse(storage.getItem(KEY)) }
  } catch {
    return empty
  }
}
