import { describe, expect, it } from 'vitest'
import { current, loadProgress, setMark, withoutParts } from './progress.js'

describe('progress marks', () => {
  it('keeps one current step and does not call the earlier one done', () => {
    const first = setMark({}, 'rows.1', 'now', 1)
    const next = setMark(first, 'rows.3', 'waiting', 2)
    expect(next).toEqual({ 'rows.3': { status: 'waiting', at: 2 } })
    expect(current(next)[0]).toBe('rows.3')
  })

  it('keeps finished steps, and clears on a second press', () => {
    const done = setMark({}, 'rows.1', 'done', 1)
    const now = setMark(done, 'rows.2', 'now', 2)
    expect(Object.keys(now)).toEqual(['rows.1', 'rows.2'])
    expect(setMark(now, 'rows.2', 'now', 3)).toEqual(done)
  })

  it('resets only the named parts, and survives bad storage', () => {
    const marks = { 'rows.1': {}, 'build.1': {}, 'sizes.2': {} }
    expect(Object.keys(withoutParts(marks, ['build', 'sizes']))).toEqual(['rows.1'])
    expect(loadProgress({ getItem: () => 'not json' })).toEqual({ marks: {}, design: '' })
  })
})
