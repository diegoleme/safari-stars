# Safari Stars

An animal-fact quiz for early readers. Listen to five clues about a mystery
animal — from the hardest to the easiest — and type its name. Each right
guess is celebrated with an animated emoji; if all clues are exhausted, the
animal is revealed.

**Live demo:** https://diegoleme.github.io/safari-stars/

## Features

- **Read-aloud clues** via the browser's Web Speech API (no dependencies), so
  children still learning to read can play on their own.
- **Spell-tolerant input**: accents and capitalization are ignored.
- **Sound feedback**: short Web Audio tones on correct, wrong, reveal, and
  completion events.
- **Progress persistence**: seen animals are stored in `localStorage`, so the
  quiz never repeats until every animal has been met. Then a trophy screen
  invites the child to play again.
- **Keyboard shortcuts**: `Enter` to submit / advance, `Space` to repeat the
  clue, `←` / `→` to navigate clues.
- **i18n-ready**: UI and animal datasets are split per locale. Ships with
  `pt-BR`, `en`, and `es`.

## Tech stack

- [Vue 3](https://vuejs.org/) + [Vite](https://vitejs.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [vue-i18n](https://vue-i18n.intlify.dev/)
- Web Speech API for text-to-speech
- Web Audio API for sound effects

## Project structure

```
src/
├── App.vue                 # Home screen + language switcher
├── components/
│   ├── QuizGame.vue        # Quiz flow, input, reveal, completion
│   └── LanguageSwitcher.vue
├── composables/
│   ├── useSpeech.js        # SpeechSynthesis wrapper + onomatopoeia fixes
│   ├── useSoundEffects.js  # Web Audio tones
│   └── useProgress.js      # localStorage per-locale seen animals
├── data/
│   └── animals/
│       ├── pt-BR.json
│       ├── en.json
│       └── es.json
├── i18n/
│   ├── index.js
│   └── locales/{pt-BR,en,es}.json
└── utils/match.js          # Accent-insensitive name matching
```

## Running locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Adding a new language

1. Drop a UI strings file at `src/i18n/locales/<locale>.json`.
2. Drop an animal dataset at `src/data/animals/<locale>.json` using the same
   shape as the existing files (`id`, `emoji`, `displayName`, `names[]`,
   `facts[]` ordered hard → easy).
3. Register the new locale in `src/i18n/index.js` and `src/App.vue`.

The `id` and `emoji` keys should match across locales so progress tracking
stays consistent if a user switches languages.

## Deployment

Every push to `main` triggers `.github/workflows/deploy.yml`, which builds
with Vite and publishes `dist/` to GitHub Pages via the official actions.

## License

MIT
