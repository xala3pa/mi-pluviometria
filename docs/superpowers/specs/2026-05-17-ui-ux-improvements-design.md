# UI/UX Improvements — Pluviometría

**Date:** 2026-05-17  
**Scope:** Visual and interaction improvements to `index.html`, `app.js`, `style.css`. No changes to storage layer, Firebase schema, or data format.

---

## 1. Calendario — Intensidad de lluvia (punto proporcional)

Each day with rainfall data shows a blue dot below the day number.

- **Size:** scales linearly from 4px (minimum, >0mm) to 10px (maximum mm in visible month)
- **Opacity:** scales from 0.3 (minimum) to 1.0 (maximum)
- **Reference:** maximum is computed per rendered month from `state.rainfallData` filtered to visible year/month. If `monthMax === 0` (all entries are 0mm), all dots render at minimum size/opacity.
- **0mm recorded:** dot renders at minimum size/opacity (distinct from no-data days which show nothing)
- **No data:** no dot

Implementation: in `renderCalendar()`, after computing `val`, calculate `intensity = val / monthMax` (clamped 0–1), then set dot size and opacity from that ratio. Add a `.rain-dot` child element to each `.calendar-day`.

---

## 2. Header — Pill toggle para ubicación

Replace `<select id="locationSelect">` with a custom pill toggle.

**HTML structure** (replaces the `<select>`):
```html
<div class="location-toggle" id="locationToggle">
  <button class="location-btn active" data-location="palazuelos">Palazuelos</button>
  <button class="location-btn" data-location="trespaderne">Trespaderne</button>
</div>
```

**CSS:**
- Container: `background: #2a2b2e`, `border-radius: 10px`, `padding: 3px`, `display: flex`
- Active button: `background: #4a9eff`, `color: #fff`, `border-radius: 8px`
- Inactive button: `background: transparent`, `color: #888`

**Behavior:** clicking a button calls `storage.setLocation(location)` — identical to the existing `change` event on the select. Active class moves to clicked button.

---

## 3. Swipe horizontal para navegación de meses

Add touch gesture support to the calendar section.

- Listen to `touchstart` and `touchend` on `.calendar-section`
- If horizontal delta > 50px and vertical delta < 30px (to avoid conflicts with scroll):
  - Swipe left → next month (same as clicking `#nextMonth`)
  - Swipe right → previous month (same as clicking `#prevMonth`)
- No animation required — instant switch, same as button behavior

---

## 4. FAB context-aware

**Icon:** FAB shows `+` when selected day has no data, `✏️` when it does. Update on every `renderCalendar()` / `updateStats()` call.

**Date badge:** A small label floats above the FAB showing the selected date (e.g. "12 may"). 

```html
<div class="fab-wrapper">
  <span class="fab-date-badge" id="fabDateBadge"></span>
  <button class="fab" id="addTodayBtn" aria-label="Añadir o editar registro">+</button>
</div>
```

Badge updates in `updateStats()` using `state.selectedDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })`.

---

## 5. Modal — Botón Borrar condicional

In `openModal()`, after loading the existing entry:
- If entry exists → show `#deleteEntryBtn` (`display: flex` or remove `hidden`)  
- If no entry → hide `#deleteEntryBtn` (`display: none`)

No logic change — `deleteEntry()` remains unchanged.

---

## 6. Estadísticas — contexto consistente

All four stats use `selectedDate` as reference. Remove the current split where monthly/yearly used `currentDate`.

**New `updateStats()` logic:**
- **Día:** `formatDateKey(selectedDate)`
- **Semana:** week containing `selectedDate` (existing logic, unchanged)
- **Mes:** month and year of `selectedDate` (currently uses `currentDate` — fix this)
- **Año:** year of `selectedDate` (currently uses `currentDate` — fix this)

This means navigating months without selecting a day keeps the stats showing the previously selected day's context — which is correct, since the selected day hasn't changed.

---

## Constraints

- No changes to Firestore schema or localStorage format
- No new dependencies
- All changes are CSS + vanilla JS within existing files (`index.html`, `app.js`, `style.css`)
- Existing data in Firebase must not be affected
