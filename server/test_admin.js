import * as dotenv from 'dotenv'
dotenv.config({ path: '../.env' })

import admin from 'firebase-admin'

console.log("Project ID:", process.env.FIREBASE_PROJECT_ID)
console.log("Client Email:", process.env.FIREBASE_CLIENT_EMAIL)

const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
console.log("Private Key starts with:", privateKey ? privateKey.substring(0, 30) : 'undefined')
console.log("Private Key ends with:", privateKey ? privateKey.slice(-30) : 'undefined')

try {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      privateKey: privateKey,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    }),
  })
  console.log("✅ Admin SDK Initialized Successfully")
} catch (err) {
  console.error("❌ Admin SDK Init Failed:", err.message)
}
