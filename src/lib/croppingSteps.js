// An image on the cropping page keeps every version added to it, oldest first. `imageId` is the
// latest, the one shown on the sizes.
export const stepsOf = (version) => version.steps ?? [{ imageId: version.imageId, name: version.name }]

// Positions and the car mark are in the picture's own pixels, so they only carry over to a version
// of the same width and height.
function withLatest(state, id, steps, images) {
  const version = state.versions.find((v) => v.id === id)
  const was = images[version.imageId]
  const now = images[steps.at(-1).imageId]
  const same = was && now && was.width === now.width && was.height === now.height
  const drop = (object) => {
    const { [id]: _, ...rest } = object
    return rest
  }
  return {
    ...state,
    versions: state.versions.map((v) => (v.id === id ? { ...v, steps, imageId: steps.at(-1).imageId } : v)),
    ...(same ? {} : { moved: drop(state.moved), marks: drop(state.marks) }),
  }
}

export function addStep(state, id, record, images) {
  const version = state.versions.find((v) => v.id === id)
  const steps = [...stepsOf(version), { imageId: record.id, name: record.name }]
  return withLatest(state, id, steps, { ...images, [record.id]: record })
}

export function removeLatestStep(state, id, images) {
  const steps = stepsOf(state.versions.find((v) => v.id === id))
  return steps.length > 1 ? withLatest(state, id, steps.slice(0, -1), images) : state
}
