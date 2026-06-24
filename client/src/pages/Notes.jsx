import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2, FileText, Clock, Eye, Brain, Layers, BookOpen } from 'lucide-react'
import useNotesStore from '../store/notesStore.js'
import FileUploader from '../components/ui/FileUploader.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { formatFileSize, timeAgo, getFileConfig } from '../utils/helpers.js'
import { uploadFile, deleteNote } from '../services/api.js'
import toast from 'react-hot-toast'

export default function Notes() {
  const { notes, addNote, removeNote, uploading, uploadProgress, setUploading, setUploadProgress, setNotes, fetchNotes, notesLoaded } = useNotesStore()
  const [view, setView] = useState('grid') // 'grid' | 'list'
  const [showUploader, setShowUploader] = useState(false)


  // Fetch real notes from backend on mount
  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  // Poll for status updates when notes are processing
  useEffect(() => {
    const hasProcessing = notes.some(n => n.status === 'processing')
    if (hasProcessing) {
      const interval = setInterval(() => {
        fetchNotes()
      }, 5000)
      return () => clearInterval(interval)
    }
  }, [notes, fetchNotes])

  const handleUpload = async (files) => {
    setUploading(true)
    setUploadProgress(0)

    for (const file of files) {
      const formData = new FormData()
      formData.append('file', file)

      try {
        const result = await uploadFile(formData, setUploadProgress)
        const error = result.results?.[0]?.error
        if (error) {
          toast.error(error)
        } else {
          const newNote = result.results?.[0]?.note || result.note
          if (newNote) addNote(newNote)
          toast.success(`"${file.name}" uploaded successfully!`)
        }
      } catch (err) {
        toast.error(`Failed to upload "${file.name}": ${err.message}`)
      }
    }

    setUploading(false)
    setUploadProgress(0)
    setShowUploader(false)
  }

  const handleDelete = async (id, title) => {
    try {
      await deleteNote(id)
      removeNote(id)
      toast.success(`"${title}" removed`)
    } catch (err) {
      toast.error(`Failed to delete: ${err.message}`)
    }
  }

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-text-muted">{notes.length} document{notes.length !== 1 ? 's' : ''} in your library</p>
        </div>
        <div className="flex items-center gap-3">
          {/* View toggle */}
          <div className="flex bg-bg-elevated border border-border rounded-xl p-1">
            {['grid', 'list'].map((v) => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${view === v ? 'bg-primary text-white' : 'text-text-muted hover:text-text'}`}>
                {v === 'grid' ? '⊞ Grid' : '☰ List'}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowUploader(!showUploader)}
            className="btn-primary flex items-center gap-2"
          >
            <FileText size={15} />
            Upload Notes
          </button>
        </div>
      </div>

      {/* Uploader */}
      <AnimatePresence>
        {showUploader && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card p-6 overflow-hidden"
          >
            <h3 className="font-semibold text-text mb-4 flex items-center gap-2">
              <BookOpen size={16} className="text-primary" />
              Upload Study Materials
            </h3>
            <FileUploader onUpload={handleUpload} uploading={uploading} progress={uploadProgress} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notes Grid/List */}
      {notes.length === 0 ? (
        <EmptyState type="notes" action={() => setShowUploader(true)} actionLabel="Upload Your First Note" />
      ) : (
        <div className={view === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
          {notes.map((note, i) => {
            const fc = getFileConfig(note.fileType)
            return (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="glass-card p-5 card-hover group"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${fc.bg}`}>
                    <span className={`text-xs font-bold ${fc.color}`}>{fc.label}</span>
                  </div>
                  <button
                    onClick={() => handleDelete(note.id, note.title)}
                    className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg hover:bg-danger-muted flex items-center justify-center text-text-subtle hover:text-danger transition-all"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                <h4 className="font-semibold text-text text-sm mb-1 line-clamp-2">{note.title}</h4>
                <p className="text-xs text-text-muted mb-3">{note.subject}</p>

                <div className="flex items-center gap-3 text-xs text-text-subtle mb-4">
                  <span className="flex items-center gap-1"><FileText size={10} /> {note.pages}p</span>
                  <span className="flex items-center gap-1"><Clock size={10} /> {timeAgo(note.createdAt)}</span>
                </div>

                {/* AI Counts */}
                <div className="flex items-center gap-2">
                  {note.flashcardCount > 0 && (
                    <span className="badge bg-primary-muted text-primary border border-primary/20 text-xs">
                      <Layers size={10} /> {note.flashcardCount} cards
                    </span>
                  )}
                  {note.quizCount > 0 && (
                    <span className="badge bg-accent-muted text-accent border border-accent/20 text-xs">
                      <Brain size={10} /> {note.quizCount} q's
                    </span>
                  )}
                </div>

                {/* Status */}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                  <span className={`badge text-xs ${note.status === 'processed' ? 'bg-success-muted text-success' : note.status === 'error' ? 'bg-danger-muted text-danger' : 'bg-warning-muted text-warning'}`}>
                    {note.status === 'processing' && <span className="w-1.5 h-1.5 rounded-full bg-warning animate-pulse mr-1 inline-block" />}
                    {note.status === 'error' ? 'Error' : note.status}
                  </span>
                  <button className="text-xs text-primary hover:text-primary-light flex items-center gap-1 transition-colors">
                    <Eye size={11} /> View
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
