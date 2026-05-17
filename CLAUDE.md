# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running locally

No build step. Serve files over HTTP (required for Service Worker and Firebase):

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

Deploy to production: drag-and-drop the folder into [Netlify Drop](https://app.netlify.com/drop).

## Architecture

Pure vanilla JS PWA — no framework, no bundler, no package manager.

**Script load order matters** (defined in `index.html`):
1. `firebase-config.js` — initializes Firebase and exposes `db` (null if SDK unavailable)
2. `storage.js` — defines `StorageService` class, instantiates global `storage`
3. `app.js` — all UI logic, reads `storage` global

**Storage layer** (`storage.js`): `StorageService` auto-detects whether Firebase loaded. If `db` is non-null, uses Firestore with real-time `onSnapshot` subscriptions. Otherwise falls back to `localStorage`. Consumers call `storage.subscribe(callback)` — the callback receives normalized data whenever it changes. Data shape after normalization: `{ "YYYY-MM-DD": { value: number, note: string } }`.

**Firestore path**: `locations/{locationId}/rainfall_data/{dateKey}` — two locations: `palazuelos`, `trespaderne`.

**App state** (`app.js`): single `state` object with `currentDate` (month being viewed), `selectedDate` (highlighted day), and `rainfallData` (latest snapshot from storage). `onDataUpdate` is the storage subscriber — it updates state and re-renders calendar + stats.

## Key behaviors

- Saving an entry with an empty value deletes it (see `saveEntry` in `app.js:234`).
- Stats (weekly/monthly/yearly) are computed client-side from the full dataset on every update — no aggregates stored.
- Weekly total uses the week of `selectedDate`; monthly/yearly totals use `currentDate` (the viewed month/year), not the selected date.
- Calendar uses Monday-first layout; `getFirstDayOfMonth` adjusts JS's Sunday-indexed `getDay()`.
- `storage.migrateToCloud()` exists but is commented out in `init()` — migrates legacy `pluviometria_data` localStorage key to Firestore.
