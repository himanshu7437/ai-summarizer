import admin from 'firebase-admin'

let firebaseApp = null

export const initFirebase = () => {
  if (!process.env.FIREBASE_PROJECT_ID) {
    console.warn('[Firebase Admin] Not configured — auth verification disabled')
    return null
  }
  if (admin.apps.length) return admin.app()
  try {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      }),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    })
    console.log('[Firebase Admin] Initialized')
    return firebaseApp
  } catch (err) {
    console.error('[Firebase Admin] Init failed:', err.message)
    return null
  }
}

export const getAdmin = () => admin
export default initFirebase
