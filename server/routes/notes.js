/**
 * Notes Route
 * CRUD for notes — backed by Firestore + Pinecone + Storage cleanup
 */

import express from 'express'
import { verifyAuth } from '../middleware/auth.js'
import { getNote, getNotesByUser, deleteNote as firestoreDeleteNote } from '../services/firestore.service.js'
import { deleteByNote } from '../services/pinecone.service.js'
import { createLogger } from '../utils/logger.js'

const log = createLogger('Notes')
const router = express.Router()

// List user notes
router.get('/', verifyAuth, async (req, res) => {
  try {
    const notes = await getNotesByUser(req.user.uid)
    res.json({ notes })
  } catch (err) {
    log.error('Failed to fetch notes', { userId: req.user.uid, error: err.message })
    res.status(500).json({ error: 'Failed to fetch notes' })
  }
})

// Get single note
router.get('/:id', verifyAuth, async (req, res) => {
  try {
    const note = await getNote(req.params.id, req.user.uid)
    if (!note) return res.status(404).json({ error: 'Note not found' })

    const { textContent, ...rest } = note
    res.json({ note: rest })
  } catch (err) {
    log.error('Failed to fetch note', { noteId: req.params.id, error: err.message })
    res.status(500).json({ error: 'Failed to fetch note' })
  }
})

// Delete note — cleanup Firestore + Pinecone + Storage
router.delete('/:id', verifyAuth, async (req, res) => {
  const noteId = req.params.id
  const userId = req.user.uid

  try {
    // Get note first (for storagePath)
    const note = await getNote(noteId, userId)
    if (!note) return res.status(404).json({ error: 'Note not found' })

    // Delete from both stores (parallel)
    await Promise.all([
      firestoreDeleteNote(noteId, userId),
      deleteByNote(noteId, userId),
    ])

    log.info('Note fully deleted', { noteId, userId })
    res.json({ success: true })
  } catch (err) {
    log.error('Failed to delete note', { noteId, userId, error: err.message })
    res.status(500).json({ error: 'Failed to delete note' })
  }
})

export default router
