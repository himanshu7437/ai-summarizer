/**
 * Chat Route
 * RAG-powered chat — uses rag.service for the full pipeline
 */

import express from 'express'
import { verifyAuth } from '../middleware/auth.js'
import { getNote, getNoteText } from '../services/firestore.service.js'
import { query as ragQuery } from '../services/rag.service.js'
import { createLogger } from '../utils/logger.js'

const log = createLogger('Chat')
const router = express.Router()

router.post('/', verifyAuth, async (req, res) => {
  const { noteId, message, history = [] } = req.body

  if (!message?.trim()) return res.status(400).json({ error: 'Message is required' })
  if (!noteId) return res.status(400).json({ error: 'noteId is required' })

  const userId = req.user.uid

  try {
    // Verify note exists and user owns it
    const note = await getNote(noteId, userId)
    if (!note) return res.status(404).json({ error: 'Note not found' })

    // Get raw text as fallback for RAG
    const fallbackText = await getNoteText(noteId, userId)

    // Run RAG pipeline
    log.info('Chat query', { noteId, userId, messageLength: message.length })
    const { answer, ragUsed } = await ragQuery(userId, noteId, message, history, fallbackText)

    res.json({ answer, noteId, ragUsed })
  } catch (err) {
    log.error('Chat failed', { noteId, userId, error: err.message })
    res.status(503).json({ error: err.message || 'AI service unavailable' })
  }
})

export default router
