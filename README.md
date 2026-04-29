# Drinking Game

A deck-based local-first PWA for drinking games, company offsites, couples, and friend groups.

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS, Framer Motion
- Dexie (IndexedDB), Zustand, Zod
- vite-plugin-pwa (offline + installable)

## Scripts

```bash
npm install
npm run dev        # dev server
npm run build      # production build
npm run preview    # preview built app
```

## Features

- **Player Mode** — pick a deck, view rules, choose drinking vs. sober mode, play.
- **Sober mode** swaps each card's punishment for a non-drinking forfeit.
- **Game** — Tinder-style card animations with flip-to-reveal, no-repeat shuffle, multi-step undo, progress indicator.
- **Admin Mode** — create/edit decks and cards, soft-archive/restore, fuzzy duplicate detection, search.
- **Import / Export JSON** with schema validation and conflict warnings on collisions.
- **Offline-first** — IndexedDB only, no backend, installable PWA.

## Data layout

Decks and cards live in IndexedDB under `drinkgame` (Dexie). Seed decks load on first run. JSON export/import is portable.

## Notes

The original prototype (CDN React + Babel standalone) lives in `prototype/` for reference.
