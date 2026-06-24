import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, File, X, CheckCircle2, Loader2, AlertCircle } from 'lucide-react'
import { formatFileSize } from '../../utils/helpers.js'

const ACCEPTED_TYPES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
}

export default function FileUploader({ onUpload, uploading, progress }) {
  const [files, setFiles] = useState([])
  const [error, setError] = useState(null)

  const onDrop = useCallback((accepted, rejected) => {
    setError(null)
    if (rejected.length) {
      setError(`Invalid file type. Accepted: PDF, DOCX, PPTX, JPG, PNG`)
      return
    }
    setFiles(accepted)
  }, [])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxFiles: 5,
    maxSize: 20 * 1024 * 1024, // 20MB
    disabled: uploading,
  })

  const removeFile = (name) => setFiles((f) => f.filter((fi) => fi.name !== name))

  const handleUpload = () => {
    if (!files.length) return
    onUpload(files)
  }

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer
          transition-all duration-300 group
          ${isDragActive && !isDragReject ? 'border-primary bg-primary-muted scale-[1.01]' : ''}
          ${isDragReject || error ? 'border-danger bg-danger-muted' : ''}
          ${!isDragActive && !error ? 'border-border hover:border-primary hover:bg-primary-muted/50' : ''}
          ${uploading ? 'opacity-60 cursor-not-allowed' : ''}
        `}
      >
        <input {...getInputProps()} />

        {/* Animated upload icon */}
        <motion.div
          animate={isDragActive ? { scale: 1.2, y: -5 } : { scale: 1, y: 0 }}
          className="w-16 h-16 rounded-2xl bg-primary-muted border border-primary/20 flex items-center justify-center mx-auto mb-4"
        >
          <Upload size={28} className={isDragActive ? 'text-primary' : 'text-text-muted group-hover:text-primary transition-colors'} />
        </motion.div>

        <p className="text-text font-semibold mb-1">
          {isDragActive ? 'Drop files here!' : 'Drag & drop your study materials'}
        </p>
        <p className="text-sm text-text-muted mb-3">or click to browse from your computer</p>
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {['PDF', 'DOCX', 'PPTX', 'JPG', 'PNG'].map((t) => (
            <span key={t} className="badge bg-bg-elevated border border-border text-text-muted">{t}</span>
          ))}
        </div>
        <p className="text-xs text-text-subtle mt-2">Max 20MB per file · Up to 5 files</p>

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 rounded-2xl opacity-5 pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, #7C3AED 1px, transparent 1px)', backgroundSize: '24px 24px' }}
        />
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 text-sm text-danger bg-danger-muted border border-danger/20 rounded-xl px-4 py-2.5"
          >
            <AlertCircle size={15} />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* File List */}
      <AnimatePresence>
        {files.map((file) => (
          <motion.div
            key={file.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-card p-4 flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-primary-muted border border-primary/20 flex items-center justify-center flex-shrink-0">
              <File size={18} className="text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text truncate">{file.name}</p>
              <p className="text-xs text-text-muted">{formatFileSize(file.size)}</p>
              {/* Upload progress bar */}
              {uploading && (
                <div className="mt-2 h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-gradient-primary rounded-full"
                    transition={{ ease: 'linear' }}
                  />
                </div>
              )}
            </div>
            {uploading ? (
              progress >= 100
                ? <CheckCircle2 size={18} className="text-success flex-shrink-0" />
                : <Loader2 size={18} className="text-primary animate-spin flex-shrink-0" />
            ) : (
              <button
                onClick={() => removeFile(file.name)}
                className="w-7 h-7 rounded-lg hover:bg-danger-muted flex items-center justify-center text-text-muted hover:text-danger transition-all"
              >
                <X size={14} />
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Upload Button */}
      {files.length > 0 && !uploading && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={handleUpload}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          <Upload size={16} />
          Upload {files.length} file{files.length > 1 ? 's' : ''}
        </motion.button>
      )}

      {uploading && (
        <div className="flex items-center justify-center gap-2 text-sm text-text-muted py-2">
          <Loader2 size={16} className="animate-spin text-primary" />
          Processing… {progress}%
        </div>
      )}
    </div>
  )
}
