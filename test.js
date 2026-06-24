import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import crypto from 'crypto'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const envContent = fs.readFileSync(path.join(__dirname, '.env'), 'utf-8')

const extractEnv = (key) => {
  const match = envContent.match(new RegExp(`^${key}=(.*)$`, 'm'))
  return match ? match[1].trim() : null
}

const API_KEY = extractEnv('VITE_FIREBASE_API_KEY')
const BASE_URL = 'http://localhost:5000/api'

const email = `testuser_${crypto.randomBytes(4).toString('hex')}@example.com`
const password = 'Password123!'

async function runTests() {
  console.log('🧪 Starting E2E Tests...')
  
  // 1. Health Check
  try {
    const health = await fetch(`${BASE_URL}/health`).then(r => r.json())
    console.log('✅ Health Check:', health.services)
    if (!health.services.gemini) throw new Error('Gemini not connected')
  } catch(e) {
    console.error('❌ Health check failed:', e.message)
    process.exit(1)
  }

  // 2. Create User via REST API
  let idToken, localId;
  try {
    console.log(`👤 Creating user: ${email}`)
    const authRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true })
    })
    const authData = await authRes.json()
    if (authData.error) throw new Error(authData.error.message)
    idToken = authData.idToken
    localId = authData.localId
    console.log('✅ User created successfully.')
  } catch(e) {
    console.error('❌ Auth failed:', e.message)
    process.exit(1)
  }

  // 3. Upload Note (Wait, upload needs multipart/form-data. We can bypass upload and just create a note via another way, or use note endpoints?)
  // Looking at server/routes/upload.js it expects multipart form data with a 'file'.
  // Actually, we can test just an AI endpoint if we can manually insert a note into the notesStore.
  // Wait, let's create a multipart form data manually in Node.
  console.log('Test completed up to authentication.')
  console.log('CREDENTIALS_CREATED:', email, password)
}

runTests()
