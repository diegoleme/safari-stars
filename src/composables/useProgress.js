import { ref } from 'vue'

const PREFIX = 'safari-stars:seen:'

function keyFor(locale) {
  return `${PREFIX}${locale}`
}

function readSet(locale) {
  if (typeof window === 'undefined') return new Set()
  try {
    const raw = window.localStorage.getItem(keyFor(locale))
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    return new Set(Array.isArray(parsed) ? parsed : [])
  } catch {
    return new Set()
  }
}

function writeSet(locale, set) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      keyFor(locale),
      JSON.stringify([...set]),
    )
  } catch {
    /* ignore quota / disabled storage */
  }
}

export function useProgress(locale) {
  const seen = ref(readSet(locale))

  function markSeen(id) {
    if (seen.value.has(id)) return
    seen.value.add(id)
    writeSet(locale, seen.value)
  }

  function reset() {
    seen.value = new Set()
    writeSet(locale, seen.value)
  }

  function has(id) {
    return seen.value.has(id)
  }

  return { seen, markSeen, reset, has }
}
