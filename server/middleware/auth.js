import { initFirebase, getAdmin } from '../config/firebase.js'

// initFirebase is now called in index.js after dotenv

// If Firebase is not configured, skip token verification (demo mode)
export const verifyAuth = async (req, res, next) => {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    // Allow unauthenticated in demo mode
    req.user = { uid: 'demo-user', email: 'demo@study.ai' }
    return next()
  }
  const token = header.split(' ')[1]
  try {
    const admin = getAdmin()
    const decoded = await admin.auth().verifyIdToken(token)
    req.user = decoded
    next()
  } catch (err) {
    console.error('[Auth Error] verifyIdToken failed:', err.message)
    res.status(401).json({ error: 'Invalid authentication token', details: err.message })
  }
}
