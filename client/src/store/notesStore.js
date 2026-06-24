import { create } from 'zustand'
import { getNotes } from '../services/api.js'

const useNotesStore = create((set, get) => ({
  notes: [],
  selectedNote: null,
  uploading: false,
  uploadProgress: 0,
  generatingAI: false,
  notesLoaded: false,

  setNotes: (notes) => set({ notes, notesLoaded: true }),
  addNote: (note) => set((s) => ({ notes: [note, ...s.notes] })),
  updateNote: (id, data) => set((s) => ({
    notes: s.notes.map((n) => n.id === id ? { ...n, ...data } : n),
  })),
  removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),
  selectNote: (note) => set({ selectedNote: note }),
  setUploading: (uploading) => set({ uploading }),
  setUploadProgress: (progress) => set({ uploadProgress: progress }),
  setGeneratingAI: (flag) => set({ generatingAI: flag }),

  getNoteById: (id) => get().notes.find((n) => n.id === id),

  /**
   * Fetch notes from the backend API
   * Called on app mount and after uploads
   */
  fetchNotes: async () => {
    try {
      const data = await getNotes()
      if (data.notes) {
        set({ notes: data.notes, notesLoaded: true })
      }
    } catch (err) {
      console.warn('[NotesStore] Failed to fetch notes from API:', err.message)
      // Don't overwrite existing notes on error
      set({ notesLoaded: true })
    }
  },
}))

export default useNotesStore
