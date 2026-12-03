import { describe, expect, it } from 'vitest'
import { addStep, removeLatestStep, stepsOf } from './croppingSteps.js'

const images = { a: { width: 10, height: 10 } }
const state = { versions: [{ id: 'v', imageId: 'a', name: 'a.png' }], moved: { v: { s: 1 } }, marks: { v: 1 } }

describe('cropping versions', () => {
  it('keeps every version and shows the latest', () => {
    const next = addStep(state, 'v', { id: 'b', name: 'b.png', width: 10, height: 10 }, images)
    expect(stepsOf(next.versions[0]).map((s) => s.name)).toEqual(['a.png', 'b.png'])
    expect(next.versions[0]).toMatchObject({ imageId: 'b', name: 'a.png' })
    expect(next.moved).toEqual({ v: { s: 1 } })
  })

  it('drops positions when the picture changes size, and can take the latest version back', () => {
    const next = addStep(state, 'v', { id: 'b', name: 'b.png', width: 20, height: 10 }, images)
    expect(next.moved).toEqual({})
    expect(next.marks).toEqual({})
    const back = removeLatestStep(next, 'v', { ...images, b: { width: 20, height: 10 } })
    expect(back.versions[0].imageId).toBe('a')
    expect(removeLatestStep(back, 'v', images)).toBe(back)
  })
})
