import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyBzDK30GJtvpjmnpXsg8rmyvsTpg4KQtOs",
    authDomain: "zed-cart-c05e1.firebaseapp.com",
    projectId: "zed-cart-c05e1",
    storageBucket: "zed-cart-c05e1.firebasestorage.app",
    messagingSenderId: "738823910709",
    appId: "1:738823910709:web:ebc71ab4624cd1807c887c",
    measurementId: "G-4059KQ3X2B"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
