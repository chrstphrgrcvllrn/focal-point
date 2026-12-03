// An image on the cropping page keeps every version added to it, oldest first, each with the stage
// it shows. Only a file named final.jpg, final_v2.jpg and so on goes on the sizes.
export const STAGES = [
  'Combined with size outlines',
  'Combined',
  'Combined with an AI-generated smooth transition',
  'Combined with generative extend',
]

export const stepsOf = (version) => version.steps ?? [{ imageId: version.imageId, name: version.name }]

const FINAL = /^final(?:_v(\d+))?\.jpe?g$/i

// The final with the highest number (final.jpg is 1); of two alike, the one added later.
export function finalStep(steps) {
  let found
  let highest = 0
  for (const step of steps) {
    const match = FINAL.exec(step.name)
    const number = match ? Number(match[1] ?? 1) : -1
    if (match && (!found || number >= highest)) [found, highest] = [step, number]
  }
  return found
}

// Positions and the car mark are in the picture's own pixels, so they only carry over to a version
// of the same width and height. `imageId` is the final, or the latest while there is none.
function withSteps(state, id, steps, images) {
  const version = state.versions.find((v) => v.id === id)
  const was = images[version.imageId]
  const used = (finalStep(steps) ?? steps.at(-1)).imageId
  const now = images[used]
  const same = was && now && was.width === now.width && was.height === now.height
  const drop = (object) => {
    const { [id]: _, ...rest } = object
    return rest
  }
  return {
    ...state,
    versions: state.versions.map((v) => (v.id === id ? { ...v, steps, imageId: used } : v)),
    ...(same ? {} : { moved: drop(state.moved), marks: drop(state.marks) }),
  }
}

export function addStep(state, id, record, images) {
  const version = state.versions.find((v) => v.id === id)
  const steps = [...stepsOf(version), { imageId: record.id, name: record.name }]
  return withSteps(state, id, steps, { ...images, [record.id]: record })
}

export function removeLatestStep(state, id, images) {
  const steps = stepsOf(state.versions.find((v) => v.id === id))
  return steps.length > 1 ? withSteps(state, id, steps.slice(0, -1), images) : state
}

export function nameStep(state, id, index, stage) {
  const steps = stepsOf(state.versions.find((v) => v.id === id))
  return {
    ...state,
    versions: state.versions.map((v) => (v.id === id ? { ...v, steps: steps.map((step, i) => (i === index ? { ...step, stage } : step)) } : v)),
  }
}
