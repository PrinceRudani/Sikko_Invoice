import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, setPersistence, browserSessionPersistence } from "firebase/auth";

export const firebaseConfig = {
    apiKey: "AIzaSyCw2f0jt2mc10OqUpoDAB34UzX8TOKVOME",
    authDomain: "invoice-app-adbbb.firebaseapp.com",
    projectId: "invoice-app-adbbb",
    storageBucket: "invoice-app-adbbb.firebasestorage.app",
    messagingSenderId: "188373499969",
    appId: "1:188373499969:web:f617fe5d2716e3dd6c46c0"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
const userManagementApp = initializeApp(firebaseConfig, "user-management");
export const userManagementAuth = getAuth(userManagementApp);

// Use session persistence — auth state is cleared when the browser/tab is closed
// Export the promise so auth operations can await it before proceeding
export const authPersistenceReady = setPersistence(auth, browserSessionPersistence).catch((err) => {
    console.error("Failed to set auth persistence:", err);
});