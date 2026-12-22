export const uniqueName = (name, taken) => {
  let candidate = name
  for (let copy = 2; taken.has(candidate.toLowerCase()); copy += 1) {
    candidate = `${name}-${copy}`
  }
  taken.add(candidate.toLowerCase())
  return candidate
}
