import { createI18n } from 'vue-i18n'
import ptBR from './locales/pt-BR.json'

export const SUPPORTED_LOCALES = ['pt-BR']
export const DEFAULT_LOCALE = 'pt-BR'

export const i18n = createI18n({
  legacy: false,
  locale: DEFAULT_LOCALE,
  fallbackLocale: DEFAULT_LOCALE,
  messages: {
    'pt-BR': ptBR,
  },
})
