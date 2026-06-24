import * as dotenv from 'dotenv'
dotenv.config({ path: '../.env' })

import { initFirebase } from './config/firebase.js'
initFirebase()

import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'

import uploadRouter from './routes/upload.js'
import notesRouter from './routes/notes.js'
import aiRouter from './routes/ai.js'
import chatRouter from './routes/chat.js'
import testRouter from './routes/test.js'

const app = express()
const PORT = process.env.PORT || 5000

// ─── Security Middleware ──────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }))
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'], credentials: true }))
app.use(morgan('dev'))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true })
const aiLimiter = rateLimit({ windowMs: 60 * 1000, max: 20, message: { error: 'Too many AI requests, try again in a minute.' } })

app.use('/api/', limiter)
app.use('/api/ai', aiLimiter)
app.use('/api/chat', aiLimiter)

// ─── Routes ──────────────────────────────────────────────────
app.use('/api/upload', uploadRouter)
app.use('/api/notes', notesRouter)
app.use('/api/ai', aiRouter)
app.use('/api/chat', chatRouter)
app.use('/api/test', testRouter)

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      gemini: !!process.env.GEMINI_API_KEY,
      firebase: !!process.env.FIREBASE_PROJECT_ID,
      pinecone: !!process.env.PINECONE_API_KEY,
    }
  })
})

// 404
app.use((req, res) => res.status(404).json({ error: 'Route not found' }))

// Error handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

// Trigger restart
app.listen(PORT, () => {
  console.log(`\n🚀 AI Study Buddy Server running on http://localhost:${PORT}`)
  console.log(`   Gemini: ${process.env.GEMINI_API_KEY ? '✅ connected' : '⚠️  not configured'}`)
  console.log(`   Firebase: ${process.env.FIREBASE_PROJECT_ID ? '✅ connected' : '⚠️  not configured'}`)
  console.log(`   Pinecone: ${process.env.PINECONE_API_KEY ? '✅ connected' : '⚠️  not configured'}\n`)
})
