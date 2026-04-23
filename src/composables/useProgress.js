import { ref, unref, watch } from 'vue'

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
    window.localStorage.setItem(keyFor(locale), JSON.stringify([...set]))
  } catch {
    /* ignore */
  }
}

export function useProgress(localeRef) {
  const currentLocale = () => unref(localeRef) || 'pt-BR'
  const seen = ref(readSet(currentLocale()))

  if (typeof localeRef === 'object' && 'value' in localeRef) {
    watch(
      () => unref(localeRef),
      (loc) => {
        seen.value = readSet(loc)
      },
    )
  }

  function markSeen(id) {
    if (seen.value.has(id)) return
    const next = new Set(seen.value)
    next.add(id)
    seen.value = next
    writeSet(currentLocale(), next)
  }

  function reset() {
    seen.value = new Set()
    writeSet(currentLocale(), seen.value)
  }

  function has(id) {
    return seen.value.has(id)
  }

  return { seen, markSeen, reset, has }
}
