/**
 * RAG Service
 * Orchestrates the full Retrieval-Augmented Generation pipeline:
 *   1. processDocument: chunk → embed → upsert to Pinecone → update Firestore
 *   2. query: embed question → search Pinecone → build context → Gemini → answer
 */

import { chunkText } from './pdf.service.js'
import { generateEmbedding, generateEmbeddings } from './embedding.service.js'
import { upsertChunks, queryByUser } from './pinecone.service.js'
import { updateNote } from './firestore.service.js'
import getGemini from '../config/gemini.js'
import { createLogger } from '../utils/logger.js'

const log = createLogger('RAG')

/**
 * Process a document: chunk the text, generate embeddings, store in Pinecone
 * Called as background work after upload
 * @param {string} noteId
 * @param {string} userId
 * @param {string} text - Full extracted text
 * @returns {Promise<{ chunkCount: number }>}
 */
export const processDocument = async (noteId, userId, text) => {
  log.info('Starting document processing', { noteId, userId, textLength: text.length })

  try {
    // 1. Chunk the text
    const chunks = chunkText(text)
    if (chunks.length === 0) {
      log.warn('No chunks generated — text may be empty', { noteId })
      await updateNote(noteId, { status: 'processed', chunkCount: 0 })
      return { chunkCount: 0 }
    }

    // 2. Generate embeddings for all chunks
    const embeddings = await generateEmbeddings(chunks)

    // 3. Upsert vectors to Pinecone
    const vectorCount = await upsertChunks(noteId, userId, chunks, embeddings)

    // 4. Update note status in Firestore
    await updateNote(noteId, {
      status: 'processed',
      chunkCount: vectorCount,
      errorMessage: null,
    })

    log.info('Document processing complete', { noteId, chunkCount: vectorCount })
    return { chunkCount: vectorCount }
  } catch (err) {
    log.error('Document processing failed', { noteId, error: err.message })

    // Update Firestore with error status so UI can show the failure
    try {
      await updateNote(noteId, {
        status: 'error',
        errorMessage: `Processing failed: ${err.message}`,
      })
    } catch (updateErr) {
      log.error('Failed to update error status in Firestore', updateErr)
    }

    throw err
  }
}

/**
 * RAG Query: embed question → search Pinecone → build context → Gemini → answer
 * @param {string} userId
 * @param {string} noteId
 * @param {string} question
 * @param {Array<{ role: string, content: string }>} history
 * @param {string} [fallbackText] - Raw text to use if Pinecone fails
 * @returns {Promise<{ answer: string, ragUsed: boolean }>}
 */
export const query = async (userId, noteId, question, history = [], fallbackText = '') => {
  const gemini = getGemini()
  if (!gemini) throw new Error('Gemini not configured')

  let contextChunks = []
  let ragUsed = false

  // Step 1: Try RAG pipeline (Pinecone search)
  try {
    const queryVector = await generateEmbedding(question)
    contextChunks = await queryByUser(userId, noteId, queryVector, 5)

    if (contextChunks.length > 0) {
      ragUsed = true
      log.info('RAG context retrieved', { noteId, chunkCount: contextChunks.length })
    } else {
      log.warn('Pinecone returned no matches — falling back to raw text', { noteId })
    }
  } catch (err) {
    log.warn('Pinecone query failed — falling back to raw text', { noteId, error: err.message })
  }

  // Step 2: Fallback to raw text if RAG returned nothing
  if (!ragUsed && fallbackText) {
    contextChunks = [fallbackText.slice(0, 4000)]
    log.debug('Using raw text fallback', { noteId, textLength: contextChunks[0].length })
  }

  if (contextChunks.length === 0) {
    return {
      answer: 'I could not find any relevant content in your notes. Please try re-uploading the document.',
      ragUsed: false,
    }
  }

  // Step 3: Build context and generate answer
  const context = contextChunks.join('\n\n---\n\n')
  const systemInstruction = `You are an AI tutor. Answer questions ONLY based on the provided study material context.
If information is not in the context, say: "This topic is not covered in the uploaded notes."
Be clear, educational, and use examples from the material when possible.

STUDY MATERIAL:
${context}`

  const contents = [
    { role: 'user', parts: [{ text: systemInstruction }] },
    { role: 'model', parts: [{ text: 'Understood. I will answer based only on the provided study material.' }] },
  ]

  // Add recent conversation history (last 6 messages)
  for (const m of history.slice(-6)) {
    contents.push({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })
  }

  contents.push({
    role: 'user',
    parts: [{ text: question }],
  })

  const res = await gemini.models.generateContent({
    model: 'gemini-2.5-flash',
    contents,
    config: {
      temperature: 0.3,
      maxOutputTokens: 1000,
    },
  })

  log.info('Answer generated', { noteId, ragUsed, answerLength: res.text?.length })
  return { answer: res.text, ragUsed }
}
