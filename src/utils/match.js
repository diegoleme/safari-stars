const COMBINING_MARKS = /[̀-ͯ]/g

export function normalize(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function matchesAnimal(guess, names) {
  const n = normalize(guess)
  if (!n) return false
  return names.some((name) => normalize(name) === n)
}
