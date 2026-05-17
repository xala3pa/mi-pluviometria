// Firebase Configuration
// TODO: Replace with your project's config object from the Firebase Console
const firebaseConfig = {
    apiKey: "AIzaSyC5MkuIvrjlmbdYlhXI3AO9g7z04CcpKG8",
    authDomain: "pluvio-b1d00.firebaseapp.com",
    projectId: "pluvio-b1d00",
    storageBucket: "pluvio-b1d00.firebasestorage.app",
    messagingSenderId: "1064270420572",
    appId: "1:1064270420572:web:90d0aab936e2cc1b936499"
};

// Initialize Firebase
// We check if firebase is available (loaded from CDN)
let db = null;

if (typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    console.log("Firebase initialized");
} else {
    console.warn("Firebase SDK not loaded. Falling back to local storage.");
}
