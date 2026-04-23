<script setup>
import { useI18n } from 'vue-i18n'
import { SUPPORTED_LOCALES, persistLocale } from '../i18n/index.js'

const { t, locale } = useI18n()

const FLAGS = {
  'pt-BR': '🇧🇷',
  en: '🇺🇸',
  es: '🇪🇸',
}

function pick(next) {
  locale.value = next
  persistLocale(next)
  if (typeof document !== 'undefined') document.documentElement.lang = next
}
</script>

<template>
  <div
    class="flex items-center gap-1 bg-white/70 rounded-full p-1 shadow-sm"
    role="group"
    :aria-label="t('language.label')"
  >
    <button
      v-for="code in SUPPORTED_LOCALES"
      :key="code"
      type="button"
      :class="[
        'px-3 py-1 rounded-full text-sm font-bold transition flex items-center gap-1',
        locale === code
          ? 'bg-jungle-500 text-white shadow'
          : 'text-jungle-700 hover:bg-jungle-50',
      ]"
      :aria-pressed="locale === code"
      :title="t(`language.${code}`)"
      @click="pick(code)"
    >
      <span aria-hidden="true">{{ FLAGS[code] }}</span>
      <span class="hidden sm:inline">{{ t(`language.${code}`) }}</span>
    </button>
  </div>
</template>
