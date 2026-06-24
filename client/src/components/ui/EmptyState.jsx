import { motion } from 'framer-motion'
import { FileSearch, Brain, Layers, MessageSquare } from 'lucide-react'

const presets = {
  notes: { icon: FileSearch, title: 'No notes yet', desc: 'Upload your first study material to get started.' },
  quiz:  { icon: Brain,      title: 'No quizzes yet', desc: 'Generate a quiz from any of your uploaded notes.' },
  flash: { icon: Layers,     title: 'No flashcards yet', desc: 'Create flashcards from your study materials.' },
  chat:  { icon: MessageSquare, title: 'Start a conversation', desc: 'Select a note and ask AI anything about it.' },
}

export default function EmptyState({ type = 'notes', action, actionLabel, title, desc }) {
  const preset = presets[type] || presets.notes
  const Icon = preset.icon
  const displayTitle = title || preset.title
  const displayDesc = desc || preset.desc

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      <div className="w-20 h-20 rounded-2xl bg-primary-muted border border-primary/20 flex items-center justify-center mb-5 animate-float">
        <Icon size={32} className="text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-text mb-2">{displayTitle}</h3>
      <p className="text-sm text-text-muted max-w-xs mb-6">{displayDesc}</p>
      {action && (
        <button onClick={action} className="btn-primary">
          {actionLabel || 'Get Started'}
        </button>
      )}
    </motion.div>
  )
}
