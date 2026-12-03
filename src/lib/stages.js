// The funnel stage a Version Name starts with: "See-1-Meta_…" is See, number 1. "Think2" works too.
const STAGE = /^\s*(see|think|do|care)(?:[-_ ]?(\d+))?(?=[-_ ]|$)/i
const ORDER = ['See', 'Think', 'Do', 'Care']

// { stage: 'See', number: '1', key: 'See-1', label: 'See 1' }, or undefined.
export function stageOf(name = '') {
  const found = STAGE.exec(name)
  if (!found) return undefined
  const stage = found[1][0].toUpperCase() + found[1].slice(1).toLowerCase()
  const number = found[2] ?? ''
  return { stage, number, key: number ? `${stage}-${number}` : stage, label: number ? `${stage} ${number}` : `${stage}, no number` }
}

// The stages the names have, in funnel order, each with its numbers and how many names are in each.
export function stageGroups(names) {
  const keys = new Map()
  for (const name of names) {
    const found = stageOf(name)
    if (found) keys.set(found.key, { ...found, count: (keys.get(found.key)?.count ?? 0) + 1 })
  }
  return ORDER.flatMap((stage) => {
    const items = [...keys.values()].filter((k) => k.stage === stage).sort((a, b) => Number(a.number) - Number(b.number))
    return items.length ? [{ stage, items }] : []
  })
}

// Nothing ticked lets everything through. Ticks for stages this feed doesn't have are ignored.
export const activeStages = (chosen, groups) =>
  chosen.filter((key) => groups.some((group) => group.items.some((item) => item.key === key)))

export const onStage = (name, chosen) => !chosen.length || chosen.includes(stageOf(name)?.key)
