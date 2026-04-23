import { ref, onBeforeUnmount, unref } from 'vue'

const synthAvailable =
  typeof window !== 'undefined' && 'speechSynthesis' in window

const voicesReady = ref(false)
let cachedVoices = []

function loadVoices() {
  if (!synthAvailable) return
  cachedVoices = window.speechSynthesis.getVoices()
  voicesReady.value = cachedVoices.length > 0
}

if (synthAvailable) {
  loadVoices()
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices)
}

const SPEECH_OVERRIDES = {
  'pt-BR': {
    méééé: 'mééé',
    béééé: 'bééé',
    muuu: 'muuu',
    'có-có-ricó': 'có có ricó',
    'au-au': 'au au',
    sssss: 'sss',
    zzzzz: 'zum zum zum',
    zzzz: 'zum zum',
    'pi-u': 'piu',
  },
  en: {
    moooo: 'moo moo',
    baaaa: 'baa baa',
    'woof-woof': 'woof woof',
    'quack-quack': 'quack quack',
    buzzzz: 'buzz buzz',
    hisssss: 'hiss hiss',
  },
  es: {
    muuu: 'muu muu',
    meee: 'mee mee',
    guauguau: 'guau guau',
    'cua-cua': 'cua cua',
    kikirikí: 'ki ki ri ki',
  },
}

export function toSpeech(text, locale = 'pt-BR') {
  let out = String(text)
  const overrides = SPEECH_OVERRIDES[locale] || {}
  for (const [from, to] of Object.entries(overrides)) {
    out = out.replaceAll(from, to)
  }
  out = out.replace(/([a-záàâãéêíóôõúüñç])\1{3,}/gi, '$1$1$1')
  return out
}

function pickVoice(locale) {
  if (!cachedVoices.length) loadVoices()
  const lang = locale.toLowerCase()
  const primary = lang.split('-')[0]
  return (
    cachedVoices.find((v) => v.lang?.toLowerCase() === lang) ||
    cachedVoices.find((v) => v.lang?.toLowerCase().startsWith(primary)) ||
    null
  )
}

export function useSpeech(localeRef) {
  const isSpeaking = ref(false)
  const supported = ref(synthAvailable)

  function currentLocale() {
    return unref(localeRef) || 'pt-BR'
  }

  function cancel() {
    if (!synthAvailable) return
    window.speechSynthesis.cancel()
    isSpeaking.value = false
  }

  function warmup() {
    if (!synthAvailable) return
    const utter = new SpeechSynthesisUtterance('.')
    utter.volume = 0
    utter.lang = currentLocale()
    window.speechSynthesis.speak(utter)
  }

  function actuallySpeak(text, rate, pitch) {
    const locale = currentLocale()
    const utter = new SpeechSynthesisUtterance(toSpeech(text, locale))
    utter.lang = locale
    utter.rate = rate
    utter.pitch = pitch
    const voice = pickVoice(locale)
    if (voice) utter.voice = voice
    utter.onstart = () => {
      isSpeaking.value = true
    }
    utter.onend = () => {
      isSpeaking.value = false
    }
    utter.onerror = () => {
      isSpeaking.value = false
    }
    window.speechSynthesis.speak(utter)
  }

  function speak(text, { rate = 0.9, pitch = 1.1 } = {}) {
    if (!synthAvailable || !text) return
    const synth = window.speechSynthesis
    if (synth.speaking || synth.pending) {
      synth.cancel()
      setTimeout(() => actuallySpeak(text, rate, pitch), 80)
    } else {
      actuallySpeak(text, rate, pitch)
    }
  }

  onBeforeUnmount(() => {
    cancel()
  })

  return { speak, cancel, warmup, isSpeaking, supported, voicesReady }
}
