// Format bytes to human-readable size
export const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Format relative time
export const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString()
}

// Truncate long text
export const truncate = (str, len = 80) =>
  str?.length > len ? str.slice(0, len) + '…' : str

// Get file type icon/color
export const fileTypeConfig = {
  pdf: { color: 'text-danger', bg: 'bg-danger-muted', label: 'PDF' },
  docx: { color: 'text-accent', bg: 'bg-accent-muted', label: 'DOCX' },
  pptx: { color: 'text-warning', bg: 'bg-warning-muted', label: 'PPTX' },
  jpg: { color: 'text-success', bg: 'bg-success-muted', label: 'IMG' },
  jpeg: { color: 'text-success', bg: 'bg-success-muted', label: 'IMG' },
  png: { color: 'text-success', bg: 'bg-success-muted', label: 'IMG' },
}

export const getFileConfig = (type) =>
  fileTypeConfig[type?.toLowerCase()] || { color: 'text-text-muted', bg: 'bg-bg-elevated', label: type?.toUpperCase() || 'FILE' }

// Generate initials from name
export const getInitials = (name) => {
  if (!name) return '?'
  return name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
}

// Difficulty color
export const difficultyConfig = {
  easy: { color: 'text-success', bg: 'bg-success-muted', label: 'Easy' },
  medium: { color: 'text-warning', bg: 'bg-warning-muted', label: 'Medium' },
  hard: { color: 'text-danger', bg: 'bg-danger-muted', label: 'Hard' },
}

// Clamp number between min/max
export const clamp = (val, min, max) => Math.min(Math.max(val, min), max)

// Shuffle array
export const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5)
