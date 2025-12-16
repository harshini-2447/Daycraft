import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getAnalytics } from 'firebase/analytics'

// Firebase configuration for DayCraft
const firebaseConfig = {
    apiKey: "AIzaSyA131ASy9kuWGEbmjWbYmHMsPtGJLTqDkA",
    authDomain: "daycraft-d1a55.firebaseapp.com",
    projectId: "daycraft-d1a55",
    storageBucket: "daycraft-d1a55.firebasestorage.app",
    messagingSenderId: "957539562238",
    appId: "1:957539562238:web:ce229870e92a9b5c6e6baf",
    measurementId: "G-XLH4HRZP4L"
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize services
export const auth = getAuth(app)
export const db = getFirestore(app)
export const analytics = getAnalytics(app)
