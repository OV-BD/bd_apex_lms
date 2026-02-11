import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyANCVaH1hoMMJEcZKvhuvE40QzFjHxAaSI",
    authDomain: "bd-lms.firebaseapp.com",
    databaseURL: "https://bd-lms-default-rtdb.firebaseio.com",
    projectId: "bd-lms",
    storageBucket: "bd-lms.firebasestorage.app",
    messagingSenderId: "748989165745",
    appId: "1:748989165745:web:3b266e425bd9e5c0ce7290"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const rtdb = getDatabase(app);
export const storage = getStorage(app);

export default app;
