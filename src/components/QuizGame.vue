<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSpeech } from '../composables/useSpeech.js'
import { useSoundEffects } from '../composables/useSoundEffects.js'
import { useProgress } from '../composables/useProgress.js'
import { matchesAnimal } from '../utils/match.js'

const props = defineProps({
  dataset: { type: Object, required: true },
})
const emit = defineEmits(['back'])

const { t, locale } = useI18n()
const { speak, cancel, supported } = useSpeech(locale)
const { playSuccess, playWrong, playReveal, playComplete } = useSoundEffects()
const { seen, markSeen, reset } = useProgress(locale)

const pool = ref([])
const current = ref(null)
const currentFacts = ref([])
const factIndex = ref(0)
const guess = ref('')
const status = ref('guessing')
const isShaking = ref(false)
const errorMessage = ref('')
const inputRef = ref(null)
const restartBtn = ref(null)

function buildPool() {
  const remaining = props.dataset.animals.filter((a) => !seen.value.has(a.id))
  pool.value = remaining.sort(() => Math.random() - 0.5)
}

function pickNext() {
  if (current.value) {
    pool.value = pool.value.filter((a) => a.id !== current.value.id)
  }
  if (pool.value.length === 0) buildPool()
  if (pool.value.length === 0) {
    current.value = null
    status.value = 'complete'
    cancel()
    playComplete()
    nextTick(() => restartBtn.value?.focus())
    return
  }
  current.value = pool.value[0]
  currentFacts.value = [...current.value.facts].sort(() => Math.random() - 0.5)
  factIndex.value = 0
  guess.value = ''
  errorMessage.value = ''
  status.value = 'guessing'
  nextTick(() => {
    inputRef.value?.focus()
    speakCurrentFact()
  })
}

const totalFacts = computed(() => currentFacts.value.length)
const currentFact = computed(() => currentFacts.value[factIndex.value] ?? '')

function speakCurrentFact() {
  if (currentFact.value) speak(currentFact.value)
}

function listenAgain() {
  speakCurrentFact()
}

function goToFact(index) {
  factIndex.value = index
  guess.value = ''
  errorMessage.value = ''
  nextTick(() => {
    inputRef.value?.focus()
    speakCurrentFact()
  })
}

function triggerWrongFeedback() {
  isShaking.value = true
  errorMessage.value = t('quiz.tryAgain')
  setTimeout(() => {
    isShaking.value = false
  }, 500)
}

function submitGuess() {
  if (!current.value || status.value !== 'guessing') return
  const text = guess.value.trim()
  if (!text) return
  if (matchesAnimal(text, current.value.names)) {
    cancel()
    status.value = 'correct'
    markSeen(current.value.id)
    playSuccess()
    speak(current.value.displayName)
    return
  }
  playWrong()
  triggerWrongFeedback()
  if (factIndex.value + 1 < totalFacts.value) {
    goToFact(factIndex.value + 1)
  }
}

function revealAnswer() {
  if (!current.value || status.value !== 'guessing') return
  cancel()
  status.value = 'reveal'
  markSeen(current.value.id)
  playReveal()
  speak(current.value.displayName)
}

function skipFact() {
  if (!current.value || status.value !== 'guessing') return
  if (factIndex.value + 1 < totalFacts.value) {
    goToFact(factIndex.value + 1)
  }
}

function previousFact() {
  if (!current.value || status.value !== 'guessing') return
  if (factIndex.value > 0) goToFact(factIndex.value - 1)
}

function nextAnimal() {
  pickNext()
}

function goBack() {
  cancel()
  emit('back')
}

function restartAll() {
  reset()
  buildPool()
  pickNext()
}

function onKeyDown(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return

  if (status.value === 'correct' || status.value === 'reveal') {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      nextAnimal()
    }
    return
  }

  if (status.value === 'complete') {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      restartAll()
    }
    return
  }

  if (status.value !== 'guessing') return
  if (e.key === 'Enter') return

  const isInput = e.target instanceof HTMLInputElement
  const hasContent = guess.value.length > 0
  if (isInput && hasContent) return

  if (e.key === 'ArrowRight') {
    e.preventDefault()
    skipFact()
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    previousFact()
  } else if (e.key === ' ') {
    e.preventDefault()
    listenAgain()
  }
}

onMounted(() => {
  buildPool()
  pickNext()
  window.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
})

watch(
  () => props.dataset,
  () => {
    buildPool()
    pickNext()
  },
)
</script>

<template>
  <div
    class="w-full bg-white/80 backdrop-blur rounded-3xl shadow-xl p-3 sm:p-8 flex flex-col gap-3 sm:gap-5"
  >
    <div class="flex items-center justify-between">
      <button
        class="text-sm text-jungle-700 font-bold hover:underline"
        @click="goBack"
      >
        ← {{ t('quiz.backHome') }}
      </button>
      <span
        v-if="status === 'guessing'"
        class="text-sm font-bold text-amber-800 bg-sun-300/70 rounded-full px-3 py-1"
      >
        {{
          t('quiz.factLabel', {
            current: factIndex + 1,
            total: totalFacts,
          })
        }}
      </span>
    </div>

    <template v-if="status === 'guessing' && current">
      <div
        :key="factIndex"
        class="anim-bounce-in bg-gradient-to-br from-sun-300 to-amber-200 rounded-2xl p-4 sm:p-8 sm:min-h-[180px] flex items-center justify-center text-center shadow-inner"
      >
        <p class="text-xl sm:text-3xl font-bold text-amber-900 leading-snug">
          {{ currentFact }}
        </p>
      </div>

      <div class="flex gap-2 justify-center">
        <button
          class="px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base rounded-full bg-amber-100 text-amber-800 font-bold border-2 border-amber-300 hover:bg-amber-200 transition disabled:opacity-40 disabled:cursor-not-allowed"
          :aria-label="t('quiz.previousFact')"
          :disabled="factIndex === 0"
          @click="previousFact"
        >
          <span class="sm:hidden">←</span>
          <span class="hidden sm:inline">← {{ t('quiz.previousFact') }}</span>
        </button>
        <button
          class="px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base rounded-full bg-jungle-500 text-white font-bold shadow hover:scale-105 transition active:scale-95 flex items-center gap-2"
          @click="listenAgain"
        >
          🔊 {{ t('quiz.listenAgain') }}
        </button>
        <button
          class="px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base rounded-full bg-amber-100 text-amber-800 font-bold border-2 border-amber-300 hover:bg-amber-200 transition disabled:opacity-40 disabled:cursor-not-allowed"
          :aria-label="t('quiz.skipFact')"
          :disabled="factIndex + 1 >= totalFacts"
          @click="skipFact"
        >
          <span class="sm:hidden">→</span>
          <span class="hidden sm:inline">{{ t('quiz.skipFact') }} →</span>
        </button>
      </div>

      <form
        class="flex flex-row gap-2 sm:gap-3 items-stretch"
        @submit.prevent="submitGuess"
      >
        <input
          ref="inputRef"
          v-model="guess"
          name="guess"
          type="text"
          autocomplete="off"
          autocapitalize="off"
          autocorrect="off"
          spellcheck="false"
          :placeholder="t('quiz.inputPlaceholder')"
          :class="[
            'flex-1 min-w-0 text-xl sm:text-3xl text-center font-bold px-3 sm:px-5 py-3 sm:py-4 rounded-2xl border-4 bg-white focus:outline-none transition-colors',
            isShaking
              ? 'anim-shake border-red-400'
              : 'border-jungle-500/40 focus:border-jungle-500',
          ]"
        />
        <button
          type="submit"
          class="shrink-0 px-4 sm:px-6 py-3 sm:py-4 text-lg sm:text-xl font-black rounded-2xl bg-sun-500 text-white shadow hover:scale-105 transition active:scale-95 disabled:opacity-50"
          :aria-label="t('quiz.submit')"
          :disabled="!guess.trim()"
        >
          <span class="sm:hidden">➡️</span>
          <span class="hidden sm:inline">➡️ {{ t('quiz.submit') }}</span>
        </button>
      </form>

      <p
        v-if="errorMessage"
        class="text-center text-red-600 font-bold text-base sm:text-lg anim-bounce-in"
      >
        ❌ {{ errorMessage }}
      </p>

      <button
        type="button"
        class="self-center text-sm sm:text-base font-bold text-amber-800/70 hover:text-amber-900 underline underline-offset-4 decoration-dashed"
        @click="revealAnswer"
      >
        🙈 {{ t('quiz.revealAnswer') }}
      </button>

      <p class="hidden sm:block text-xs text-center text-amber-800/60">
        {{ t('quiz.shortcuts') }}
      </p>
      <p v-if="!supported" class="text-xs text-center text-amber-800/70">
        {{ t('speech.unsupported') }}
      </p>
    </template>

    <template v-else-if="status === 'correct' && current">
      <div class="flex flex-col items-center text-center gap-4 py-4">
        <div class="text-9xl sm:text-[10rem] anim-bounce-in leading-none">
          {{ current.emoji }}
        </div>
        <h2 class="text-3xl sm:text-4xl font-black text-jungle-700">
          🎉 {{ t('quiz.correctTitle') }}
        </h2>
        <p class="text-2xl sm:text-3xl font-bold text-amber-900 capitalize">
          {{ current.displayName }}
        </p>
        <button
          class="mt-2 px-8 py-4 text-xl font-black rounded-full bg-sun-500 text-white shadow-lg hover:scale-105 transition active:scale-95"
          @click="nextAnimal"
        >
          ▶ {{ t('quiz.next') }}
        </button>
      </div>
    </template>

    <template v-else-if="status === 'reveal' && current">
      <div class="flex flex-col items-center text-center gap-4 py-4">
        <div class="text-9xl sm:text-[10rem] anim-bounce-in leading-none">
          {{ current.emoji }}
        </div>
        <h2 class="text-2xl sm:text-3xl font-black text-jungle-700">
          {{ t('quiz.revealTitle') }}
        </h2>
        <p class="text-3xl sm:text-4xl font-black text-amber-900 capitalize">
          {{ current.displayName }}
        </p>
        <button
          class="mt-2 px-8 py-4 text-xl font-black rounded-full bg-sun-500 text-white shadow-lg hover:scale-105 transition active:scale-95"
          @click="nextAnimal"
        >
          ▶ {{ t('quiz.next') }}
        </button>
      </div>
    </template>

    <template v-else-if="status === 'complete'">
      <div class="flex flex-col items-center text-center gap-4 py-6">
        <div class="text-8xl sm:text-9xl anim-bounce-in leading-none">🏆</div>
        <h2 class="text-3xl sm:text-4xl font-black text-jungle-700">
          {{ t('complete.title') }}
        </h2>
        <p class="text-lg sm:text-xl text-amber-900/80 max-w-md">
          {{ t('complete.description') }}
        </p>
        <div class="flex flex-wrap gap-3 justify-center">
          <button
            ref="restartBtn"
            class="px-8 py-4 text-xl font-black rounded-full bg-sun-500 text-white shadow-lg hover:scale-105 transition active:scale-95"
            @click="restartAll"
          >
            🔄 {{ t('complete.restart') }}
          </button>
          <button
            class="px-6 py-4 text-lg font-bold rounded-full bg-white border-2 border-jungle-500/40 text-jungle-700 hover:bg-jungle-50 transition"
            @click="goBack"
          >
            🏠 {{ t('quiz.backHome') }}
          </button>
        </div>
      </div>
    </template>
  </div>
</template>
