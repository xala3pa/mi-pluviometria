# UI/UX Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve usability and visual design of the Pluviometría PWA across six focused areas without touching the storage layer or Firebase schema.

**Architecture:** Pure vanilla JS/CSS/HTML app — no build step, no framework. All changes are in `index.html`, `app.js`, and `style.css`. Serve locally with `python3 -m http.server 8080` to verify changes.

**Tech Stack:** Vanilla JS ES6, CSS custom properties, Firebase Firestore SDK v8 (untouched), Service Worker (untouched)

---

## Task 1: Fix stats context — all use selectedDate

**Files:**
- Modify: `app.js` lines 116–137 (`updateStats` monthly/yearly block)

Currently `viewYear` and `viewMonth` are derived from `state.currentDate` (the viewed month). Monthly and yearly totals should use `state.selectedDate` instead, so all four stats refer to the same logical date context.

- [ ] **Step 1: Open `app.js` and find the monthly block (around line 116)**

Look for this code:
```javascript
// 3. Monthly (Viewed Month)
const viewYear = state.currentDate.getFullYear();
const viewMonth = state.currentDate.getMonth();
```

- [ ] **Step 2: Replace it with selectedDate**

```javascript
// 3. Monthly (Selected Month)
const viewYear = state.selectedDate.getFullYear();
const viewMonth = state.selectedDate.getMonth();
```

Note: `viewYear` is already reused for the yearly block (step 4 in the original code), so this single change fixes both monthly and yearly — both will now use `selectedDate`'s year.

- [ ] **Step 3: Verify in browser**

Serve app: `python3 -m http.server 8080` → open `http://localhost:8080`

1. Navigate to a month that has rainfall data
2. Click a day in that month → confirm "Mes" stat shows the sum for that month
3. Navigate to a different month using the `<` `>` buttons
4. Without clicking any day in the new month, confirm "Semana" and "Mes" still show the previously selected day's context
5. Click a day in the new month → confirm "Mes" now shows the new month's total

---

## Task 2: Hide delete button when no data exists

**Files:**
- Modify: `app.js` — `openModal()` function (around line 214)

- [ ] **Step 1: Find `openModal` in `app.js`**

Look for:
```javascript
const openModal = () => {
    const dateKey = formatDateKey(state.selectedDate);
    const item = state.rainfallData[dateKey];
```

- [ ] **Step 2: Add delete button visibility logic after loading the item**

After the line `elements.editModal.hidden = false;`, add:

```javascript
elements.deleteEntryBtn.style.display = item ? '' : 'none';
```

The full updated function should look like:
```javascript
const openModal = () => {
    const dateKey = formatDateKey(state.selectedDate);
    const item = state.rainfallData[dateKey];
    const val = item ? (typeof item === 'object' ? item.value : item) : '';
    const note = item && typeof item === 'object' ? item.note : '';

    elements.rainfallInput.value = val;
    if (elements.noteInput) {
        elements.noteInput.value = note;
    }

    elements.modalDate.textContent = state.selectedDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    elements.editModal.hidden = false;
    elements.deleteEntryBtn.style.display = item ? '' : 'none';
    elements.rainfallInput.focus();
};
```

- [ ] **Step 3: Verify in browser**

1. Click a day with no data → FAB → modal opens → "Borrar" button should NOT be visible
2. Enter a value → Guardar → click same day → FAB → modal opens → "Borrar" IS visible
3. Click "Borrar" → entry deleted → open modal for that day again → "Borrar" gone

---

## Task 3: FAB — wrapper, date badge, context-aware icon

**Files:**
- Modify: `index.html` — FAB button markup
- Modify: `style.css` — FAB positioning, add `.fab-wrapper` and `.fab-date-badge`
- Modify: `app.js` — `updateStats()` to update icon and badge

### 3a: HTML — wrap FAB in container with badge

- [ ] **Step 1: Find the FAB in `index.html`**

Look for:
```html
<button class="fab" id="addTodayBtn" aria-label="Añadir o editar registro">
    +
</button>
```

- [ ] **Step 2: Replace with wrapped version**

```html
<div class="fab-wrapper">
    <span class="fab-date-badge" id="fabDateBadge"></span>
    <button class="fab" id="addTodayBtn" aria-label="Añadir o editar registro">+</button>
</div>
```

### 3b: CSS — move positioning to wrapper, add badge styles

- [ ] **Step 3: Find `.fab` in `style.css`**

Look for:
```css
.fab {
    position: absolute;
    bottom: var(--spacing-lg);
    right: var(--spacing-lg);
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--primary-color), var(--primary-hover));
    border: none;
    color: white;
    font-size: 2rem;
    box-shadow: var(--shadow-lg);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s;
    z-index: 20;
}
```

- [ ] **Step 4: Replace `.fab` block and add wrapper + badge styles**

```css
.fab-wrapper {
    position: absolute;
    bottom: var(--spacing-lg);
    right: var(--spacing-lg);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    z-index: 20;
}

.fab-date-badge {
    background: rgba(0, 0, 0, 0.6);
    color: var(--text-secondary);
    font-size: 0.7rem;
    padding: 2px 8px;
    border-radius: 10px;
    white-space: nowrap;
    font-family: inherit;
}

.fab {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--primary-color), var(--primary-hover));
    border: none;
    color: white;
    font-size: 2rem;
    box-shadow: var(--shadow-lg);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s;
}

.fab:active {
    transform: scale(0.95);
}
```

### 3c: JS — update FAB icon and badge in updateStats()

- [ ] **Step 5: Find the end of `updateStats()` in `app.js`**

Look for the block that sets `noteDisplay.textContent`. Add after it:

```javascript
// Update FAB icon and date badge
const addBtn = elements.addTodayBtn;
const badge = document.getElementById('fabDateBadge');
addBtn.textContent = dayItem ? '✏️' : '+';
badge.textContent = state.selectedDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
```

- [ ] **Step 6: Verify in browser**

1. On load, FAB should show `+` and badge should show today's date (e.g. "17 may")
2. Click a day with data → FAB shows `✏️`, badge updates to that date
3. Click a day without data → FAB shows `+`
4. Toast container (`bottom: 80px`) should still appear above FAB — confirm no overlap

---

## Task 4: Replace location `<select>` with pill toggle

**Files:**
- Modify: `index.html` — replace `<select>` with pill buttons
- Modify: `style.css` — replace `.location-select` with `.location-toggle` styles
- Modify: `app.js` — update `elements` object and `initListeners()`

### 4a: HTML

- [ ] **Step 1: Find the select in `index.html`**

```html
<select id="locationSelect" class="location-select">
    <option value="palazuelos">Palazuelos</option>
    <option value="trespaderne">Trespaderne</option>
</select>
```

- [ ] **Step 2: Replace with pill toggle**

```html
<div class="location-toggle" id="locationToggle">
    <button class="location-btn active" data-location="palazuelos">Palazuelos</button>
    <button class="location-btn" data-location="trespaderne">Trespaderne</button>
</div>
```

### 4b: CSS

- [ ] **Step 3: Find `.location-select` block in `style.css` (lines 89–111)**

Remove the entire `.location-select` and `.location-select:focus` blocks. Add in their place:

```css
.location-toggle {
    display: flex;
    background-color: var(--surface-color);
    border-radius: var(--radius-sm);
    padding: 3px;
    gap: 2px;
}

.location-btn {
    flex: 1;
    padding: var(--spacing-sm) var(--spacing-md);
    border: none;
    border-radius: 6px;
    background: transparent;
    color: var(--text-secondary);
    font-family: inherit;
    font-size: 0.9rem;
    cursor: pointer;
    transition: all 0.2s;
}

.location-btn.active {
    background-color: var(--primary-color);
    color: #000;
    font-weight: 600;
}
```

### 4c: JS

- [ ] **Step 4: Update `elements` object in `app.js`**

Find:
```javascript
locationSelect: document.getElementById('locationSelect'),
```

Replace with:
```javascript
locationToggle: document.getElementById('locationToggle'),
```

- [ ] **Step 5: Update `initListeners()` in `app.js`**

Find the location change block:
```javascript
// Location Change
if (elements.locationSelect) {
    elements.locationSelect.addEventListener('change', (e) => {
        const newLocation = e.target.value;
        storage.setLocation(newLocation);
    });
}
```

Replace with:
```javascript
// Location Change
if (elements.locationToggle) {
    elements.locationToggle.addEventListener('click', (e) => {
        const btn = e.target.closest('.location-btn');
        if (!btn) return;
        const newLocation = btn.dataset.location;
        elements.locationToggle.querySelectorAll('.location-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        storage.setLocation(newLocation);
    });
}
```

- [ ] **Step 6: Verify in browser**

1. Header shows "Palazuelos | Trespaderne" pill toggle — Palazuelos highlighted
2. Tap Trespaderne → highlights, data reloads for Trespaderne
3. Tap Palazuelos → switches back, data reloads for Palazuelos
4. Confirm native OS picker no longer appears

---

## Task 5: Rain intensity dot on calendar days

**Files:**
- Modify: `style.css` — replace `.calendar-day.has-data::after` pseudo-element with `.rain-dot` class
- Modify: `app.js` — `renderCalendar()` to inject dynamic `.rain-dot` div

### 5a: CSS

- [ ] **Step 1: Find `.calendar-day.has-data::after` in `style.css`**

```css
.calendar-day.has-data::after {
    content: '';
    width: 4px;
    height: 4px;
    background-color: var(--accent-color);
    border-radius: 50%;
    position: absolute;
    bottom: 4px;
}

.calendar-day.selected.has-data::after {
    background-color: #000;
}
```

- [ ] **Step 2: Remove those two blocks and add `.rain-dot` class**

```css
.rain-dot {
    border-radius: 50%;
    background-color: var(--primary-color);
    flex-shrink: 0;
    margin-top: 1px;
}

.calendar-day.selected .rain-dot {
    background-color: rgba(0, 0, 0, 0.4);
}
```

Note: `.calendar-day` already has `display: flex; flex-direction: column; align-items: center; justify-content: center;` so the dot stacks naturally below the number.

### 5b: JS — compute intensity and inject dot

- [ ] **Step 3: Find `renderCalendar()` in `app.js`**

After the line `elements.calendarGrid.innerHTML = '';`, add the month-max calculation:

```javascript
// Compute max mm in visible month for intensity scaling
const monthValues = Object.entries(state.rainfallData)
    .filter(([key]) => {
        const [y, m] = key.split('-').map(Number);
        return y === year && m === month + 1;
    })
    .map(([, item]) => (typeof item === 'object' ? item.value : item));
const monthMax = monthValues.length > 0 ? Math.max(...monthValues) : 0;
const denominator = monthMax > 0 ? monthMax : 1;
```

- [ ] **Step 4: Find the rain dot injection point in the day-rendering loop**

Find this block in `renderCalendar()`:
```javascript
if (val !== undefined) {
    dayEl.classList.add('has-data');
    // Optional: show value in calendar? Maybe too crowded.
}

if (note) {
    dayEl.classList.add('has-note');
}
```

Replace with:
```javascript
if (val !== undefined) {
    dayEl.classList.add('has-data');
    const intensity = val / denominator; // 0.0 – 1.0
    const dotSize = 4 + intensity * 6;  // 4px – 10px
    const dotOpacity = Math.max(0.3, intensity); // 0.3 – 1.0
    const dot = document.createElement('div');
    dot.className = 'rain-dot';
    dot.style.width = `${dotSize}px`;
    dot.style.height = `${dotSize}px`;
    dot.style.opacity = dotOpacity;
    dayEl.appendChild(dot);
}

if (note) {
    dayEl.classList.add('has-note');
}
```

- [ ] **Step 5: Verify in browser**

1. A month with rainfall data: days with data should show a blue dot of varying size
2. The day with the most mm should have the largest, most opaque dot
3. A 0mm recorded day shows the smallest, most transparent dot (not invisible)
4. Days with no entry show no dot
5. Selected day (cyan background): dot should appear dark/translucent, not disappear

---

## Task 6: Swipe horizontal for month navigation

**Files:**
- Modify: `app.js` — `initListeners()` to add touch gesture support on `.calendar-section`

- [ ] **Step 1: Find `initListeners()` in `app.js` and add swipe listeners at the end**

Add after all existing event listeners, before the closing `};`:

```javascript
// Swipe to navigate months
let touchStartX = 0;
let touchStartY = 0;
const calendarSection = document.querySelector('.calendar-section');

calendarSection.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
}, { passive: true });

calendarSection.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 50 && Math.abs(dy) < 30) {
        if (dx < 0) {
            state.currentDate.setMonth(state.currentDate.getMonth() + 1);
        } else {
            state.currentDate.setMonth(state.currentDate.getMonth() - 1);
        }
        renderCalendar();
        updateStats();
    }
}, { passive: true });
```

- [ ] **Step 2: Verify on mobile or browser DevTools device emulation**

1. Open DevTools → toggle device toolbar (iPhone/Android)
2. Touch and drag left on the calendar → month advances
3. Touch and drag right → month goes back
4. Short taps (no drag) don't trigger navigation
5. Vertical scroll on the calendar section doesn't accidentally trigger month change
