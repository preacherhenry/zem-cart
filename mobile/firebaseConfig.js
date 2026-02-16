import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { initializeAuth, getReactNativePersistence, getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
    apiKey: "AIzaSyBzDK30GJtvpjmnpXsg8rmyvsTpg4KQtOs",
    authDomain: "zed-cart-c05e1.firebaseapp.com",
    projectId: "zed-cart-c05e1",
    storageBucket: "zed-cart-c05e1.firebasestorage.app",
    messagingSenderId: "738823910709",
    appId: "1:738823910709:web:ebc71ab4624cd1807c887c",
    measurementId: "G-4059KQ3X2B"
};

// Initialize Firebase
let app;
let auth;

if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
    auth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage)
    });
} else {
    app = getApp();
    auth = getAuth(app);
}


export { auth };
export const db = getFirestore(app);
export const storage = getStorage(app);
