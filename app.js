/**
 * Pluviometría App Logic
 */

// State
const state = {
    currentDate: new Date(),
    selectedDate: new Date(),
    rainfallData: {}, // Format: "YYYY-MM-DD": float
};

// DOM Elements
const elements = {
    calendarGrid: document.getElementById('calendarGrid'),
    calendarMonthYear: document.getElementById('calendarMonthYear'),
    prevMonthBtn: document.getElementById('prevMonth'),
    nextMonthBtn: document.getElementById('nextMonth'),
    currentDateDisplay: document.getElementById('currentDateDisplay'),
    locationToggle: document.getElementById('locationToggle'),

    // Stats
    dailyTotal: document.getElementById('dailyTotal'),
    weeklyTotal: document.getElementById('weeklyTotal'),
    monthlyTotal: document.getElementById('monthlyTotal'),
    yearlyTotal: document.getElementById('yearlyTotal'),

    // Modal
    editModal: document.getElementById('inputModal'),
    modalDate: document.getElementById('modalDateTitle'),
    rainfallInput: document.getElementById('rainfallInput'),
    noteInput: document.getElementById('noteInput'),
    closeModalBtn: document.getElementById('closeModal'),
    saveEntryBtn: document.getElementById('saveEntryBtn'),
    deleteEntryBtn: document.getElementById('deleteEntryBtn'),
    addTodayBtn: document.getElementById('addTodayBtn'),
    quickActionChips: document.querySelectorAll('.chip'),
};

// Utils
const formatDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year, month) => {
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1; // Adjust for Monday start (0=Mon, 6=Sun)
};

// Storage Integration
const onDataUpdate = (data) => {
    state.rainfallData = data;
    updateStats();
    renderCalendar();
};



// Toast Logic
const showToast = (message, type = 'success') => {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'toastFadeOut 0.3s forwards';
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3000);
};

const deleteEntry = () => {
    const key = formatDateKey(state.selectedDate);
    storage.deleteData(key);
    closeModal();
};

//    // Stats Logic
const updateStats = () => {
    const data = state.rainfallData;

    // 1. Daily (Selected Date)
    const dayKey = formatDateKey(state.selectedDate);
    const dayItem = data[dayKey];
    const dayVal = dayItem ? (typeof dayItem === 'object' ? dayItem.value : dayItem) : 0;
    const dayNote = dayItem && typeof dayItem === 'object' ? dayItem.note : '';

    // 2. Weekly (Week of Selected Date)
    let weekSum = 0;
    const selDate = new Date(state.selectedDate);
    const dayOfWeek = selDate.getDay() || 7; // 1=Mon, 7=Sun
    const startOfWeek = new Date(selDate);
    startOfWeek.setDate(selDate.getDate() - dayOfWeek + 1);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    Object.entries(data).forEach(([key, item]) => {
        const date = new Date(key);
        if (date >= startOfWeek && date <= endOfWeek) {
            const val = typeof item === 'object' ? item.value : item;
            weekSum += val;
        }
    });

    // 3. Monthly (Selected Month)
    const viewYear = state.selectedDate.getFullYear();
    const viewMonth = state.selectedDate.getMonth();
    let monthSum = 0;

    Object.entries(data).forEach(([key, item]) => {
        const [y, m] = key.split('-').map(Number);
        if (y === viewYear && m === viewMonth + 1) {
            const val = typeof item === 'object' ? item.value : item;
            monthSum += val;
        }
    });

    // 4. Yearly (Viewed Year)
    let yearSum = 0;
    Object.entries(data).forEach(([key, item]) => {
        const [y] = key.split('-').map(Number);
        if (y === viewYear) {
            const val = typeof item === 'object' ? item.value : item;
            yearSum += val;
        }
    });

    elements.dailyTotal.textContent = `${dayVal.toFixed(1)} mm`;
    elements.weeklyTotal.textContent = `${weekSum.toFixed(1)} mm`;
    elements.monthlyTotal.textContent = `${monthSum.toFixed(1)} mm`;
    elements.yearlyTotal.textContent = `${yearSum.toFixed(1)} mm`;

    // Show note in stats if exists
    const noteDisplay = document.getElementById('dailyNoteDisplay');
    if (noteDisplay) {
        noteDisplay.textContent = dayNote ? `📝 ${dayNote}` : '';
    }

    // Update FAB icon and date badge
    const addBtn = elements.addTodayBtn;
    const badge = document.getElementById('fabDateBadge');
    addBtn.textContent = dayItem ? '✏️' : '+';
    badge.textContent = state.selectedDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
};

// Calendar Logic
const renderCalendar = () => {
    const year = state.currentDate.getFullYear();
    const month = state.currentDate.getMonth();

    elements.calendarMonthYear.textContent = new Date(year, month).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    elements.calendarGrid.innerHTML = '';

    // Compute max mm in visible month for intensity scaling
    const monthValues = Object.entries(state.rainfallData)
        .filter(([key]) => {
            const [y, m] = key.split('-').map(Number);
            return y === year && m === month + 1;
        })
        .map(([, item]) => (typeof item === 'object' ? item.value : item));
    const monthMax = monthValues.length > 0 ? Math.max(...monthValues) : 0;
    const denominator = monthMax > 0 ? monthMax : 1;

    const firstDay = new Date(year, month, 1).getDay(); // 0 = Sunday
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Adjust for Monday start
    const startDay = firstDay === 0 ? 6 : firstDay - 1;

    // Empty cells
    for (let i = 0; i < startDay; i++) {
        const empty = document.createElement('div');
        empty.className = 'calendar-day empty';
        elements.calendarGrid.appendChild(empty);
    }

    // Days
    for (let i = 1; i <= daysInMonth; i++) {
        const dayEl = document.createElement('div');
        dayEl.className = 'calendar-day';
        dayEl.textContent = i;

        const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        const item = state.rainfallData[dateKey];
        const val = item ? (typeof item === 'object' ? item.value : item) : undefined;
        const note = item && typeof item === 'object' ? item.note : '';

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

        if (state.selectedDate.getDate() === i &&
            state.selectedDate.getMonth() === month &&
            state.selectedDate.getFullYear() === year) {
            dayEl.classList.add('selected');
        }

        const today = new Date();
        if (i === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            dayEl.classList.add('today');
        }

        dayEl.addEventListener('click', () => {
            state.selectedDate = new Date(year, month, i);
            updateStats(state.rainfallData);
            renderCalendar();
        });

        elements.calendarGrid.appendChild(dayEl);
    }
};

// Modal Logic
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

const closeModal = () => {
    elements.editModal.hidden = true;
};

const saveEntry = async () => {
    const val = parseFloat(elements.rainfallInput.value);
    const note = elements.noteInput ? elements.noteInput.value.trim() : '';
    const key = formatDateKey(state.selectedDate);

    closeModal(); // Close first for better UX

    if (!isNaN(val) && val >= 0) {
        await storage.saveData(key, val, note);
        showToast("Guardado correctamente", "success");
    } else {
        // If value is empty but note exists? 
        // For now, if value is empty, we delete everything. 
        // Or should we allow note without value? Let's assume value is required for now.
        if (elements.rainfallInput.value === '') {
            await storage.deleteData(key);
            showToast("Registro borrado", "success");
        }
    }
};


// Event Listeners
const initListeners = () => {
    elements.prevMonthBtn.addEventListener('click', () => {
        state.currentDate.setMonth(state.currentDate.getMonth() - 1);
        renderCalendar();
        updateStats(); // Update stats for new month view
    });

    elements.nextMonthBtn.addEventListener('click', () => {
        state.currentDate.setMonth(state.currentDate.getMonth() + 1);
        renderCalendar();
        updateStats(); // Update stats for new month view
    });

    elements.addTodayBtn.addEventListener('click', () => {
        // Open modal for the currently selected date
        openModal();
    });

    elements.closeModalBtn.addEventListener('click', closeModal);
    elements.editModal.addEventListener('click', (e) => {
        if (e.target === elements.editModal) closeModal();
    });

    elements.saveEntryBtn.addEventListener('click', saveEntry);
    elements.deleteEntryBtn.addEventListener('click', deleteEntry);

    elements.quickActionChips.forEach(chip => {
        chip.addEventListener('click', () => {
            elements.rainfallInput.value = chip.dataset.value;
        });
    });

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

    // Swipe to navigate months
    let touchStartX = 0;
    let touchStartY = 0;
    const calendarSection = document.querySelector('.calendar-section');
    if (!calendarSection) return;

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
};

// Init
const init = () => {
    // storage is global from storage.js
    storage.subscribe(onDataUpdate);
    storage.init();

    // Optional: Check for migration
    // storage.migrateToCloud();

    renderCalendar();
    updateStats();
    initListeners();

    // Service Worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('SW registered'))
            .catch(err => console.log('SW error', err));
    }
};

init();
