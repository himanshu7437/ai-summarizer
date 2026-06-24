/**
 * AI Route
 * Summarize, Quiz, Flashcards — all backed by Firestore
 */

import express from 'express'
import { verifyAuth } from '../middleware/auth.js'
import { getNote, getNoteText, updateNote } from '../services/firestore.service.js'
import {
  generateSummary,
  generateQuiz,
  generateFlashcards,
} from '../services/aiService.js'
import { createLogger } from '../utils/logger.js'

const log = createLogger('AI')
const router = express.Router()

/**
 * Fetch note and its text content, with ownership check
 */
const getNoteWithText = async (noteId, userId, res) => {
  const note = await getNote(noteId, userId)
  if (!note) {
    res.status(404).json({ error: 'Note not found' })
    return null
  }

  const text = await getNoteText(noteId, userId)
  if (!text) {
    res.status(400).json({ error: 'Note has no text content' })
    return null
  }

  return { note, text }
}

// Summarize
router.post('/summarize', verifyAuth, async (req, res) => {
  const { noteId, mode = 'quick' } = req.body
  if (!noteId) return res.status(400).json({ error: 'noteId is required' })

  try {
    const result = await getNoteWithText(noteId, req.user.uid, res)
    if (!result) return

    log.info('Generating summary', { noteId, mode })
    const summary = await generateSummary(result.text, mode)
    res.json({ summary, mode, noteId })
  } catch (err) {
    log.error('Summarize failed', { noteId, error: err.message })
    res.status(503).json({ error: err.message || 'AI service unavailable' })
  }
})

// Quiz
router.post('/quiz', verifyAuth, async (req, res) => {
  const { noteId, difficulty = 'medium' } = req.body
  if (!noteId) return res.status(400).json({ error: 'noteId is required' })

  try {
    const result = await getNoteWithText(noteId, req.user.uid, res)
    if (!result) return

    log.info('Generating quiz', { noteId, difficulty })
    const questions = await generateQuiz(result.text, difficulty)

    // Update quiz count in Firestore
    await updateNote(noteId, { quizCount: (result.note.quizCount || 0) + 1 })

    res.json({ questions, difficulty, noteId })
  } catch (err) {
    log.error('Quiz generation failed', { noteId, error: err.message })
    res.status(503).json({ error: err.message || 'AI service unavailable' })
  }
})

// Flashcards
router.post('/flashcards', verifyAuth, async (req, res) => {
  const { noteId } = req.body
  if (!noteId) return res.status(400).json({ error: 'noteId is required' })

  try {
    const result = await getNoteWithText(noteId, req.user.uid, res)
    if (!result) return

    log.info('Generating flashcards', { noteId })
    const flashcards = await generateFlashcards(result.text)

    // Update flashcard count in Firestore
    await updateNote(noteId, { flashcardCount: flashcards.length })

    res.json({ flashcards, noteId })
  } catch (err) {
    log.error('Flashcard generation failed', { noteId, error: err.message })
    res.status(503).json({ error: err.message || 'AI service unavailable' })
  }
})

export default router
