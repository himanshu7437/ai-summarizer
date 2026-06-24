/**
 * Upload Route
 * Handles file upload → Storage → Text Extraction → Firestore → Background RAG Processing
 */

import express from 'express'
import { upload } from '../middleware/upload.js'
import { verifyAuth } from '../middleware/auth.js'
import { extractText, cleanText } from '../services/pdf.service.js'
import { saveNote } from '../services/firestore.service.js'
import { processDocument } from '../services/rag.service.js'
import { v4 as uuidv4 } from 'uuid'
import { createLogger } from '../utils/logger.js'

const log = createLogger('Upload')
const router = express.Router()

router.post('/', verifyAuth, upload.array('file', 5), async (req, res) => {
  const files = req.files
  if (!files?.length) return res.status(400).json({ error: 'No file uploaded' })

  const userId = req.user.uid
  const results = []

  for (const file of files) {
    const noteId = uuidv4()
    try {
      log.info('Processing upload', { noteId, fileName: file.originalname, userId, size: file.size })

      // 1. Storage upload skipped (Free Tier)

      // 2. Extract text from file
      const rawText = await extractText(file.buffer, file.mimetype)
      const cleanedText = cleanText(rawText)

      if (!cleanedText) {
        log.warn('No text extracted from file', { noteId, fileName: file.originalname })
      }

      // 3. Save note metadata + text to Firestore
      const noteData = {
        userId,
        title: file.originalname.replace(/\.[^.]+$/, ''),
        subject: 'Uncategorized',
        fileType: file.originalname.split('.').pop().toLowerCase(),
        fileSize: (file.size / (1024 * 1024)).toFixed(2),
        pages: Math.ceil(cleanedText.split('\n').length / 30),
        status: 'processing',
        textContent: cleanedText,
        chunkCount: 0,
        quizCount: 0,
        flashcardCount: 0,
        errorMessage: null,
      }

      const savedNote = await saveNote(noteId, noteData)

      // 4. Background: chunk, embed, store in Pinecone
      //    Using setImmediate so the upload response returns immediately
      setImmediate(async () => {
        try {
          await processDocument(noteId, userId, cleanedText)
          log.info('Background processing complete', { noteId })
        } catch (err) {
          // processDocument already updates Firestore status to 'error'
          log.error('Background processing failed', { noteId, error: err.message })
        }
      })

      // Return note metadata (exclude textContent from response)
      const { textContent, ...noteWithoutText } = savedNote
      results.push({ note: noteWithoutText })

    } catch (err) {
      log.error('Upload failed', { noteId, fileName: file.originalname, error: err.message })
      results.push({ error: `Failed to process ${file.originalname}: ${err.message}` })
    }
  }

  res.json({ results, count: results.length })
})

export default router
