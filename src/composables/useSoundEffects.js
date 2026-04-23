let ctx = null

function getCtx() {
  if (typeof window === 'undefined') return null
  if (ctx) return ctx
  const Ctor = window.AudioContext || window.webkitAudioContext
  if (!Ctor) return null
  ctx = new Ctor()
  return ctx
}

function playTone(freq, startAt, duration, { type = 'sine', gain = 0.15 } = {}) {
  const audio = getCtx()
  if (!audio) return
  const osc = audio.createOscillator()
  const g = audio.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, audio.currentTime + startAt)
  g.gain.setValueAtTime(0.0001, audio.currentTime + startAt)
  g.gain.exponentialRampToValueAtTime(gain, audio.currentTime + startAt + 0.02)
  g.gain.exponentialRampToValueAtTime(
    0.0001,
    audio.currentTime + startAt + duration,
  )
  osc.connect(g).connect(audio.destination)
  osc.start(audio.currentTime + startAt)
  osc.stop(audio.currentTime + startAt + duration + 0.05)
}

function resumeIfNeeded() {
  const audio = getCtx()
  if (audio && audio.state === 'suspended') audio.resume()
}

export function useSoundEffects() {
  function playSuccess() {
    resumeIfNeeded()
    playTone(523.25, 0, 0.14, { type: 'triangle' })
    playTone(659.25, 0.13, 0.14, { type: 'triangle' })
    playTone(783.99, 0.26, 0.22, { type: 'triangle' })
  }

  function playWrong() {
    resumeIfNeeded()
    playTone(220, 0, 0.12, { type: 'square', gain: 0.08 })
    playTone(165, 0.11, 0.16, { type: 'square', gain: 0.08 })
  }

  function playReveal() {
    resumeIfNeeded()
    playTone(392, 0, 0.14, { type: 'sine', gain: 0.1 })
    playTone(329.63, 0.13, 0.2, { type: 'sine', gain: 0.1 })
  }

  function playComplete() {
    resumeIfNeeded()
    playTone(523.25, 0, 0.15, { type: 'triangle' })
    playTone(659.25, 0.15, 0.15, { type: 'triangle' })
    playTone(783.99, 0.3, 0.15, { type: 'triangle' })
    playTone(1046.5, 0.45, 0.35, { type: 'triangle' })
  }

  return { playSuccess, playWrong, playReveal, playComplete }
}
