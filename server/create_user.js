import * as dotenv from 'dotenv'
dotenv.config({ path: '../.env' })

import { initializeApp, cert } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
}

initializeApp({
  credential: cert(serviceAccount)
})

const email = 'test_admin_user@example.com'
const password = 'Password123!'

async function createAdminUser() {
  try {
    const userRecord = await getAuth().createUser({
      email,
      password,
    })
    console.log('✅ User created via Admin SDK:', userRecord.uid)
    console.log('Credentials:', email, password)
  } catch (error) {
    if (error.code === 'auth/email-already-exists') {
        console.log('✅ User already exists. Credentials:', email, password)
    } else {
        console.error('❌ Failed to create user:', error)
    }
  }
}

createAdminUser()
