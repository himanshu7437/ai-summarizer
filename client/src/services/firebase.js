// Firebase Client SDK Configuration
// Values are loaded from .env (VITE_ prefix for Vite)
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'demo-api-key',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'demo.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'demo-project',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'demo.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || 'demo-app-id',
}

// Only initialize Firebase if real credentials are provided
const hasRealConfig = import.meta.env.VITE_FIREBASE_API_KEY &&
  import.meta.env.VITE_FIREBASE_API_KEY !== 'your_firebase_web_api_key'

let app = null
let auth = null
let db = null
let storage = null
let googleProvider = null

if (hasRealConfig) {
  try {
    app = initializeApp(firebaseConfig)
    auth = getAuth(app)
    db = getFirestore(app)
    storage = getStorage(app)
    googleProvider = new GoogleAuthProvider()
    googleProvider.addScope('email')
    googleProvider.addScope('profile')
  } catch (err) {
    console.warn('[Firebase] Init failed — running in demo mode:', err.message)
    auth = null; db = null; storage = null; googleProvider = null
  }
} else {
  console.info('[Firebase] No credentials found — running in demo mode. Add keys to .env to enable auth.')
}

export { auth, db, storage, googleProvider }
export default app
