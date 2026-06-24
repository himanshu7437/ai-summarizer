/**
 * Pinecone Service
 * Vector storage and retrieval with multi-user isolation
 * Replaces vectorService.js with userId-scoped operations
 */

import { getPineconeIndex } from '../config/pinecone.js'
import { createLogger } from '../utils/logger.js'

const log = createLogger('Pinecone')

/**
 * Store text chunk embeddings in Pinecone
 * @param {string} noteId
 * @param {string} userId
 * @param {string[]} chunks - Original text chunks
 * @param {number[][]} embeddings - Corresponding embedding vectors
 * @returns {Promise<number>} Number of vectors upserted
 */
export const upsertChunks = async (noteId, userId, chunks, embeddings) => {
  const index = getPineconeIndex()
  if (!index) throw new Error('Pinecone not configured')

  if (chunks.length !== embeddings.length) {
    throw new Error(`Chunk/embedding count mismatch: ${chunks.length} chunks, ${embeddings.length} embeddings`)
  }

  const vectors = chunks.map((chunk, i) => ({
    id: `${noteId}-chunk-${i}`,
    values: embeddings[i],
    metadata: {
      noteId,
      userId,         // ← Multi-user isolation
      chunkIndex: i,
      text: chunk.slice(0, 500), // Store truncated text for retrieval
    },
  }))

  // Pinecone recommends batches of 100 for upsert
  const BATCH_SIZE = 100
  for (let i = 0; i < vectors.length; i += BATCH_SIZE) {
    const batch = vectors.slice(i, i + BATCH_SIZE)
    await index.upsert(batch)
    log.debug(`Upserted batch`, { start: i, count: batch.length, noteId })
  }

  log.info('Vectors upserted', { noteId, userId, vectorCount: vectors.length })
  return vectors.length
}

/**
 * Query Pinecone for relevant chunks, filtered by userId and noteId
 * @param {string} userId
 * @param {string} noteId
 * @param {number[]} queryVector
 * @param {number} topK
 * @returns {Promise<string[]>} Matched text chunks
 */
export const queryByUser = async (userId, noteId, queryVector, topK = 5) => {
  const index = getPineconeIndex()
  if (!index) throw new Error('Pinecone not configured')

  const filter = { userId, noteId }

  log.debug('Querying vectors', { userId, noteId, topK })

  const results = await index.query({
    vector: queryVector,
    topK,
    filter,
    includeMetadata: true,
  })

  const chunks = results.matches.map((m) => m.metadata.text)
  log.debug('Query results', { noteId, matchCount: chunks.length, topScore: results.matches[0]?.score })
  return chunks
}

/**
 * Delete all vectors for a note (with userId safety check)
 * @param {string} noteId
 * @param {string} userId
 * @returns {Promise<void>}
 */
export const deleteByNote = async (noteId, userId) => {
  const index = getPineconeIndex()
  if (!index) {
    log.warn('Pinecone not configured — skipping vector deletion', { noteId })
    return
  }

  try {
    await index.deleteMany({ filter: { noteId, userId } })
    log.info('Vectors deleted', { noteId, userId })
  } catch (err) {
    log.error('Failed to delete vectors', { noteId, userId, error: err.message })
    // Don't throw — note deletion should still succeed even if vector cleanup fails
  }
}
