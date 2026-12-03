import { describe, expect, it } from 'vitest'
import { addStep, finalStep, nameStep, removeLatestStep, stepsOf } from './croppingSteps.js'

const images = { a: { width: 10, height: 10 } }
const state = { versions: [{ id: 'v', imageId: 'a', name: 'final.jpg' }], moved: { v: { s: 1 } }, marks: { v: 1 } }
const named = (...names) => names.map((name) => ({ name }))

describe('cropping versions', () => {
  it('puts only final files on the sizes, the highest number first', () => {
    expect(finalStep(named('combined.jpg', 'final-draft.jpg', 'final.png'))).toBeUndefined()
    expect(finalStep(named('final.jpg', 'combined.jpg')).name).toBe('final.jpg')
    expect(finalStep(named('final_v10.jpg', 'FINAL_v2.JPEG', 'final.jpg')).name).toBe('final_v10.jpg')
  })

  it('keeps every version, and positions while the final stays the same size', () => {
    const next = addStep(state, 'v', { id: 'b', name: 'extra.png', width: 20, height: 10 }, images)
    expect(stepsOf(next.versions[0]).map((s) => s.name)).toEqual(['final.jpg', 'extra.png'])
    expect(next.versions[0]).toMatchObject({ imageId: 'a', name: 'final.jpg' })
    expect(next.moved).toEqual({ v: { s: 1 } })
  })

  it('drops positions when the final changes size, and can take the latest version back', () => {
    const next = addStep(state, 'v', { id: 'b', name: 'final_v2.jpg', width: 20, height: 10 }, images)
    expect(next.versions[0].imageId).toBe('b')
    expect(next.moved).toEqual({})
    expect(next.marks).toEqual({})
    const back = removeLatestStep(next, 'v', { ...images, b: { width: 20, height: 10 } })
    expect(back.versions[0].imageId).toBe('a')
    expect(removeLatestStep(back, 'v', images)).toBe(back)
    expect(stepsOf(nameStep(back, 'v', 0, 'Combined').versions[0])[0].stage).toBe('Combined')
  })
})
