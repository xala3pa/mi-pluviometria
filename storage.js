/**
 * Storage Wrapper
 * Handles switching between Firebase and LocalStorage
 */

class StorageService {
    constructor() {
        this.useFirebase = !!db;
        this.listeners = [];
        this.localData = {};
        this.locationId = 'palazuelos'; // Default
        this.unsubscribe = null; // Firebase unsubscribe function

        // Initial setup
        this.updatePaths();
    }

    updatePaths() {
        if (this.useFirebase) {
            this.collectionPath = `locations/${this.locationId}/rainfall_data`;
        } else {
            this.storageKey = `pluviometria_data_${this.locationId}`;
        }
    }

    setLocation(locationId) {
        this.locationId = locationId;
        this.updatePaths();

        // Refresh data connection
        if (this.useFirebase) {
            if (this.unsubscribe) {
                this.unsubscribe();
                this.unsubscribe = null;
            }
            this.subscribeToUpdates();
        } else {
            this.loadLocal();
        }
    }

    // Initialize (load data)
    async init() {
        if (this.useFirebase) {
            this.subscribeToUpdates();
        } else {
            this.loadLocal();
        }
    }

    loadLocal() {
        const stored = localStorage.getItem(this.storageKey);
        this.localData = stored ? JSON.parse(stored) : {};
        this.notifyListeners(this.localData);
    }

    saveLocal() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.localData));
        this.notifyListeners(this.localData);
    }

    // Subscribe to changes
    subscribe(callback) {
        this.listeners.push(callback);
        // Immediately notify with current data if available
        if (!this.useFirebase) {
            callback(this.normalizeData(this.localData));
        }
    }

    notifyListeners(data) {
        const normalized = this.normalizeData(data);
        this.listeners.forEach(cb => cb(normalized));
    }

    // Helper to ensure all data points are objects { value, note }
    normalizeData(data) {
        const normalized = {};
        Object.entries(data).forEach(([key, val]) => {
            if (typeof val === 'number') {
                normalized[key] = { value: val, note: '' };
            } else {
                normalized[key] = val;
            }
        });
        return normalized;
    }

    // Firebase Subscription
    subscribeToUpdates() {
        if (!this.useFirebase) return;

        this.unsubscribe = db.collection(this.collectionPath).onSnapshot((snapshot) => {
            const data = {};
            snapshot.forEach((doc) => {
                const docData = doc.data();
                // Handle legacy format in DB if any
                if (typeof docData.value === 'object') {
                    data[doc.id] = docData.value; // Should not happen with current structure but just in case
                } else {
                    // We store flattened in DB: { date, value, note, timestamp }
                    // But our app expects: { value: number, note: string }
                    data[doc.id] = {
                        value: docData.value,
                        note: docData.note || ''
                    };
                }
            });
            this.notifyListeners(data);
        }, (error) => {
            console.error("Error getting documents: ", error);
            // Fallback?
        });
    }

    // CRUD Operations
    async saveData(dateKey, value, note = '') {
        const dataPoint = { value, note };

        if (this.useFirebase) {
            try {
                await db.collection(this.collectionPath).doc(dateKey).set({
                    date: dateKey,
                    value: value,
                    note: note,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
                console.log(`✅ Guardado en Firebase (${this.locationId}): ${dateKey} = ${value}, Note: ${note}`);
            } catch (error) {
                console.error("Error writing document: ", error);
                alert("Error saving to cloud: " + error.message);
            }
        } else {
            this.localData[dateKey] = dataPoint;
            this.saveLocal();
        }
    }

    async deleteData(dateKey) {
        if (this.useFirebase) {
            try {
                await db.collection(this.collectionPath).doc(dateKey).delete();
                console.log(`🗑️ Borrado de Firebase (${this.locationId}): ${dateKey}`);
            } catch (error) {
                console.error("Error removing document: ", error);
            }
        } else {
            delete this.localData[dateKey];
            this.saveLocal();
        }
    }

    // Migration helper (upload local to cloud)
    async migrateToCloud() {
        if (!this.useFirebase) return;

        // Migrate default data to default location if needed
        const oldStored = localStorage.getItem('pluviometria_data');
        if (oldStored) {
            console.log("Migrating legacy data to default location...");
            const data = JSON.parse(oldStored);
            const batch = db.batch();

            Object.entries(data).forEach(([key, val]) => {
                const ref = db.collection(this.collectionPath).doc(key);
                batch.set(ref, {
                    date: key,
                    value: val,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
            });

            await batch.commit();
            console.log("Migration complete");
            // Rename old key to avoid re-migration
            localStorage.setItem('pluviometria_data_migrated', oldStored);
            localStorage.removeItem('pluviometria_data');
        }
    }
}

const storage = new StorageService();
