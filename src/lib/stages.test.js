import { describe, expect, it } from 'vitest'
import { activeStages, onStage, stageGroups, stageOf } from './stages.js'

const names = ['Do-1-Meta_X', 'See-2-Meta_X', 'See-1-Meta_X', 'See-1-LinkedIn_X', 'Think1_X', 'think-2-x', 'Dome-1', 'Other']

describe('stages', () => {
  it('reads the stage and number from the start of the name', () => {
    expect(stageOf('See-1-Meta_X').key).toBe('See-1')
    expect(stageOf('Think1_X').key).toBe('Think-1')
    expect(stageOf('Dome-1')).toBeUndefined()
    expect(stageOf('Other')).toBeUndefined()
  })

  it('groups what the feed has, in funnel order', () => {
    expect(stageGroups(names).map((g) => [g.stage, g.items.map((i) => [i.key, i.count])])).toEqual([
      ['See', [['See-1', 2], ['See-2', 1]]],
      ['Think', [['Think-1', 1], ['Think-2', 1]]],
      ['Do', [['Do-1', 1]]],
    ])
  })

  it('filters by the ticked keys the feed has', () => {
    const chosen = activeStages(['See-1', 'See-9'], stageGroups(names))
    expect(chosen).toEqual(['See-1'])
    expect(names.filter((n) => onStage(n, chosen))).toEqual(['See-1-Meta_X', 'See-1-LinkedIn_X'])
    expect(onStage('Other', [])).toBe(true)
  })
})
