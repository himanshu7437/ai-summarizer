/**
 * Firestore Service
 * Persistent CRUD for notes collection — replaces the in-memory Map()
 * All queries enforce userId for multi-user isolation
 */

import { getAdmin } from '../config/firebase.js'
import { createLogger } from '../utils/logger.js'

const log = createLogger('Firestore')

/** @returns {FirebaseFirestore.Firestore} */
const getDb = () => {
  const admin = getAdmin()
  if (!admin) throw new Error('Firebase Admin not initialized')
  return admin.firestore()
}

const NOTES_COLLECTION = 'notes'

/**
 * Save a new note document
 * @param {string} noteId
 * @param {object} noteData
 * @returns {Promise<object>} The saved note data with id
 */
export const saveNote = async (noteId, noteData) => {
  const db = getDb()
  const docRef = db.collection(NOTES_COLLECTION).doc(noteId)

  const doc = {
    ...noteData,
    createdAt: noteData.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  await docRef.set(doc)
  log.info('Note saved', { noteId, userId: doc.userId })
  return { id: noteId, ...doc }
}

/**
 * Get a single note by ID with userId ownership check
 * @param {string} noteId
 * @param {string} userId
 * @returns {Promise<object|null>}
 */
export const getNote = async (noteId, userId) => {
  const db = getDb()
  const doc = await db.collection(NOTES_COLLECTION).doc(noteId).get()

  if (!doc.exists) {
    log.debug('Note not found', { noteId })
    return null
  }

  const data = doc.data()
  if (data.userId !== userId) {
    log.warn('Unauthorized note access attempt', { noteId, requestedBy: userId, ownedBy: data.userId })
    return null
  }

  return { id: doc.id, ...data }
}

/**
 * Get all notes for a user
 * @param {string} userId
 * @returns {Promise<object[]>}
 */
export const getNotesByUser = async (userId) => {
  const db = getDb()
  const snapshot = await db
    .collection(NOTES_COLLECTION)
    .where('userId', '==', userId)
    .get()

  const notes = []
  snapshot.forEach((doc) => {
    const { textContent, ...rest } = doc.data()
    notes.push({ id: doc.id, ...rest })
  })

  // Sort by createdAt descending (avoids needing a Firestore composite index)
  notes.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))

  log.debug('Fetched user notes', { userId, count: notes.length })
  return notes
}

/**
 * Get note text content (for AI features)
 * @param {string} noteId
 * @param {string} userId
 * @returns {Promise<string|null>}
 */
export const getNoteText = async (noteId, userId) => {
  const note = await getNote(noteId, userId)
  if (!note) return null
  return note.textContent || ''
}

/**
 * Update a note (partial update)
 * @param {string} noteId
 * @param {object} updates
 * @returns {Promise<void>}
 */
export const updateNote = async (noteId, updates) => {
  const db = getDb()
  await db.collection(NOTES_COLLECTION).doc(noteId).update({
    ...updates,
    updatedAt: new Date().toISOString(),
  })
  log.debug('Note updated', { noteId, fields: Object.keys(updates) })
}

/**
 * Delete a note with ownership check
 * @param {string} noteId
 * @param {string} userId
 * @returns {Promise<boolean>} true if deleted
 */
export const deleteNote = async (noteId, userId) => {
  const note = await getNote(noteId, userId)
  if (!note) return false

  const db = getDb()
  await db.collection(NOTES_COLLECTION).doc(noteId).delete()
  log.info('Note deleted', { noteId, userId })
  return true
}
