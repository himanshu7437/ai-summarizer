import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach Firebase ID token to every request
api.interceptors.request.use(async (config) => {
  try {
    const { auth } = await import('./firebase.js')
    if (auth) {
      await auth.authStateReady()
      if (auth.currentUser) {
        const token = await auth.currentUser.getIdToken()
        config.headers.Authorization = `Bearer ${token}`
      }
    }
  } catch {
    // No auth available (demo mode)
  }
  return config
})

// Response interceptor for error handling
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message = err.response?.data?.message || err.message || 'Something went wrong'
    return Promise.reject(new Error(message))
  }
)

// ─── API Methods ──────────────────────────────────────────────
export const uploadFile = (formData, onProgress) =>
  api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => onProgress?.(Math.round((e.loaded / e.total) * 100)),
  })

export const getNotes = () => api.get('/notes')
export const getNote = (id) => api.get(`/notes/${id}`)
export const deleteNote = (id) => api.delete(`/notes/${id}`)

export const generateSummary = (noteId, mode) => api.post('/ai/summarize', { noteId, mode })
export const generateQuiz = (noteId, difficulty, type) => api.post('/ai/quiz', { noteId, difficulty, type })
export const generateFlashcards = (noteId) => api.post('/ai/flashcards', { noteId })
export const sendChatMessage = (noteId, message, history) => api.post('/chat', { noteId, message, history })
export const generateStudyPlan = (data) => api.post('/ai/study-plan', data)

export default api
