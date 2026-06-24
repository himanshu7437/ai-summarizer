/**
 * Embedding Service
 * Generates text embeddings via Gemini API
 * Extracted from aiService.js for separation of concerns
 * 
 * Rate-limit aware: processes sequentially with delays
 * to stay within Gemini free-tier limits (~1500 RPM for embeddings)
 */

import getGemini from '../config/gemini.js'
import { createLogger } from '../utils/logger.js'

const log = createLogger('Embedding')

const MODEL = 'gemini-embedding-2'
const DIMENSIONS = 768
const MAX_INPUT_LENGTH = 8000
const DELAY_BETWEEN_CALLS_MS = 500   // 500ms between each call (~120 RPM)
const MAX_RETRIES = 3
const BASE_BACKOFF_MS = 2000          // Start at 2s, then 4s, then 8s

/**
 * Generate embedding for a single text chunk
 * @param {string} text
 * @returns {Promise<number[]>} 768-dimensional vector
 */
export const generateEmbedding = async (text) => {
  const gemini = getGemini()
  if (!gemini) throw new Error('Gemini not configured — cannot generate embeddings')

  const truncated = text.slice(0, MAX_INPUT_LENGTH)

  const res = await gemini.models.embedContent({
    model: MODEL,
    contents: truncated,
    config: { outputDimensionality: DIMENSIONS },
  })

  return res.embeddings[0].values
}

/**
 * Generate embeddings for multiple text chunks
 * Processes SEQUENTIALLY with delays to avoid rate limits
 * Retries with exponential backoff on 429 errors
 * @param {string[]} chunks
 * @returns {Promise<number[][]>} Array of 768-dimensional vectors
 */
export const generateEmbeddings = async (chunks) => {
  if (!chunks.length) return []

  log.info('Generating embeddings', { chunkCount: chunks.length, delayMs: DELAY_BETWEEN_CALLS_MS })

  const embeddings = []

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i]

    // Retry loop with exponential backoff
    let lastErr = null
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const vector = await generateEmbedding(chunk)
        embeddings.push(vector)
        lastErr = null
        break
      } catch (err) {
        lastErr = err
        const is429 = err.message?.includes('429') || err.message?.includes('RESOURCE_EXHAUSTED')

        if (is429 && attempt < MAX_RETRIES - 1) {
          const backoff = BASE_BACKOFF_MS * Math.pow(2, attempt)
          log.warn(`Rate limited on chunk ${i}/${chunks.length}, backing off ${backoff}ms (attempt ${attempt + 1}/${MAX_RETRIES})`)
          await sleep(backoff)
        } else if (attempt < MAX_RETRIES - 1) {
          log.warn(`Embedding failed for chunk ${i}, retrying... (attempt ${attempt + 1}/${MAX_RETRIES})`, { error: err.message })
          await sleep(1000)
        }
      }
    }

    if (lastErr) {
      log.error(`Embedding permanently failed for chunk ${i} after ${MAX_RETRIES} attempts`, lastErr)
      throw lastErr
    }

    // Progress log every 10 chunks
    if ((i + 1) % 10 === 0 || i === chunks.length - 1) {
      log.info(`Embedding progress: ${i + 1}/${chunks.length}`)
    }

    // Throttle between calls
    if (i < chunks.length - 1) {
      await sleep(DELAY_BETWEEN_CALLS_MS)
    }
  }

  log.info('All embeddings generated', { count: embeddings.length, dimensions: DIMENSIONS })
  return embeddings
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
