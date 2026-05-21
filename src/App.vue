<script setup>
import { ref, computed, nextTick, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import QuizGame from './components/QuizGame.vue'
import LanguageSwitcher from './components/LanguageSwitcher.vue'
import animalsPtBR from './data/animals/pt-BR.json'
import animalsEn from './data/animals/en.json'
import animalsEs from './data/animals/es.json'
import { useSpeech } from './composables/useSpeech.js'

const DATASETS = {
  'pt-BR': animalsPtBR,
  en: animalsEn,
  es: animalsEs,
}

const { t, locale } = useI18n()
const { warmup } = useSpeech(locale.value)
const started = ref(false)
const startBtn = ref(null)

const dataset = computed(() => DATASETS[locale.value] ?? animalsPtBR)

function start() {
  warmup()
  started.value = true
}

function backHome() {
  started.value = false
  nextTick(() => startBtn.value?.focus())
}

onMounted(() => {
  if (typeof document !== 'undefined') document.documentElement.lang = locale.value
  startBtn.value?.focus()
})

watch(locale, (val) => {
  if (typeof document !== 'undefined') document.documentElement.lang = val
})

watch(started, (val) => {
  if (!val) nextTick(() => startBtn.value?.focus())
})
</script>

<template>
  <main class="min-h-full flex flex-col items-center px-3 sm:px-4 py-3 sm:py-10">
    <header
      class="w-full max-w-3xl flex items-center justify-between mb-3 sm:mb-6 gap-3"
    >
      <div class="flex items-center gap-2">
        <span class="text-2xl sm:text-4xl anim-float inline-block">🦁</span>
        <div>
          <h1 class="text-lg sm:text-2xl font-black text-jungle-700 leading-none">
            {{ t('app.title') }}
          </h1>
          <p class="hidden sm:block text-xs sm:text-sm text-amber-800/70">
            {{ t('app.subtitle') }}
          </p>
        </div>
      </div>
      <LanguageSwitcher />
    </header>

    <section class="w-full max-w-3xl flex-1 flex items-stretch">
      <div
        v-if="!started"
        class="w-full bg-white/80 backdrop-blur rounded-3xl shadow-xl p-6 sm:p-10 flex flex-col items-center text-center gap-5"
      >
        <div class="text-6xl sm:text-7xl anim-wiggle">🐘🦒🐧</div>
        <h2 class="text-3xl sm:text-4xl font-black text-jungle-700">
          {{ t('home.welcome') }}
        </h2>
        <p class="text-lg sm:text-xl text-amber-900/80 max-w-md">
          {{ t('home.description') }}
        </p>
        <button
          ref="startBtn"
          class="mt-2 px-8 py-4 text-2xl font-black rounded-full bg-sun-500 text-white shadow-lg hover:scale-105 transition active:scale-95 focus:outline-none focus:ring-4 focus:ring-sun-300"
          @click="start"
        >
          ▶ {{ t('home.start') }}
        </button>
        <p class="text-sm text-amber-800/60">{{ t('home.hint') }}</p>
      </div>

      <QuizGame v-else :dataset="dataset" @back="backHome" />
    </section>
  </main>
</template>
