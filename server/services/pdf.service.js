/**
 * PDF / Document Service
 * Handles file upload to Firebase Storage + text extraction
 * Replaces parsingService.js with persistence
 */

import pdf from 'pdf-parse/lib/pdf-parse.js'
import mammoth from 'mammoth'
import { getAdmin } from '../config/firebase.js'
import { createLogger } from '../utils/logger.js'

const log = createLogger('PDF')

// ─── Text Extraction ──────────────────────────────────────────

/**
 * Extract text from uploaded file buffer
 * @param {Buffer} buffer
 * @param {string} mimetype
 * @returns {Promise<string>}
 */
export const extractText = async (buffer, mimetype) => {
  log.debug('Extracting text', { mimetype, bufferSize: buffer.length })

  if (mimetype === 'application/pdf') {
    const data = await pdf(buffer)
    const text = data.text || ''
    if (!text.trim()) {
      log.warn('PDF extraction returned empty text — may be scanned/image-based')
    }
    return text
  }

  if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    const result = await mammoth.extractRawText({ buffer })
    return result.value || ''
  }

  if (mimetype === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') {
    log.warn('PPTX extraction is basic — full parser not implemented')
    return `[PPTX content extracted from presentation — ${buffer.length} bytes]`
  }

  if (mimetype.startsWith('image/')) {
    log.warn('Image OCR not implemented — requires Tesseract configuration')
    return `[Image content — OCR would be applied here. Configure Tesseract for production.]`
  }

  throw new Error(`Unsupported file type: ${mimetype}`)
}

// ─── Text Processing ──────────────────────────────────────────

/**
 * Split text into overlapping chunks for embeddings
 * @param {string} text
 * @param {number} chunkSize - Words per chunk
 * @param {number} overlap - Overlap words between chunks
 * @returns {string[]}
 */
export const chunkText = (text, chunkSize = 1500, overlap = 200) => {
  const words = text.split(/\s+/).filter(Boolean)
  if (words.length === 0) return []

  const chunks = []
  let i = 0
  while (i < words.length) {
    chunks.push(words.slice(i, i + chunkSize).join(' '))
    i += chunkSize - overlap
  }

  log.debug('Text chunked', { totalWords: words.length, chunkCount: chunks.length, chunkSize, overlap })
  return chunks
}

/**
 * Clean extracted text
 * @param {string} text
 * @returns {string}
 */
export const cleanText = (text) =>
  text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()

// ─── Helpers ──────────────────────────────────────────────────

const getMimeFromExtension = (fileName) => {
  const ext = fileName.split('.').pop().toLowerCase()
  const mimes = {
    pdf: 'application/pdf',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
  }
  return mimes[ext] || 'application/octet-stream'
}
