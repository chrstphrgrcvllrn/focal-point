// Long file names differ at the end, so the middle is what gets cut.
export const shortName = (name, max = 26) => {
  if (name.length <= max) return name
  const tail = Math.ceil((max - 1) * 0.6)
  return `${name.slice(0, max - 1 - tail)}…${name.slice(-tail)}`
}
