// Pairs pasted image paths (":hoxton/…/name_do_5_octa_….jpg") with designs by filename.
const words = (name) => name.toLowerCase().split('/').pop().replace(/\.[a-z0-9]+$/, '')
  .split(/[^a-z0-9]+/).filter(Boolean).map((word) => word.replace(/^0+(?=\d)/, ''))

// A design is named after its first upload, so the stage at the end of that name doesn't count.
const key = (name) => {
  const list = words(name)
  while (list.length && /^(outlines|combined|final|v\d+)$/.test(list.at(-1))) list.pop()
  return list
}

const holds = (list, run) => run.length > 0 && list.some((_, i) => run.every((word, j) => list[i + j] === word))

// Design id -> path. A path goes to the most specific design in it: "do_5_octa" is not "do_5".
export function matchPaths(text, designs) {
  const found = {}
  for (const path of text.split(/\s+/).filter(Boolean)) {
    const list = words(path)
    const [best] = designs
      .map((design) => ({ id: design.id, run: key(design.name) }))
      .filter(({ run }) => holds(list, run))
      .sort((a, b) => b.run.length - a.run.length)
    if (best) found[best.id] ??= path
  }
  return found
}
