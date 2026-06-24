import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FileText, Brain, Layers, MessageSquare, TrendingUp,
  Upload, Clock, Target, Flame, ArrowRight, BookOpen,
  BarChart2, Zap,
} from 'lucide-react'
import useAuthStore from '../store/authStore.js'
import useNotesStore from '../store/notesStore.js'
import { timeAgo, getFileConfig } from '../utils/helpers.js'

const statCards = [
  { icon: FileText, label: 'Notes Uploaded', key: 'notes', color: 'text-primary', bg: 'bg-primary-muted border-primary/20' },
  { icon: Brain,    label: 'Summaries',      key: 'summaries', color: 'text-accent', bg: 'bg-accent-muted border-accent/20' },
  { icon: Layers,   label: 'Flashcards',     key: 'flashcards', color: 'text-success', bg: 'bg-success-muted border-success/20' },
  { icon: Target,   label: 'Quizzes Done',   key: 'quizzes', color: 'text-warning', bg: 'bg-warning-muted border-warning/20' },
]

const quickActions = [
  { icon: Upload,       label: 'Upload Notes',   to: '/notes',      color: 'from-primary to-primary-dark', desc: 'Add new study material' },
  { icon: Brain,        label: 'Get Summary',    to: '/summarize',  color: 'from-accent to-accent-dark', desc: 'AI-powered summaries' },
  { icon: Layers,       label: 'Flashcards',     to: '/flashcards', color: 'from-success to-green-600', desc: 'Review your cards' },
  { icon: MessageSquare,label: 'AI Chat',        to: '/chat',       color: 'from-warning to-orange-500', desc: 'Ask your notes anything' },
]

export default function Dashboard() {
  const { user } = useAuthStore()
  const { notes, fetchNotes } = useNotesStore()
  const navigate = useNavigate()

  useEffect(() => { fetchNotes() }, [fetchNotes])

  const firstName = user?.displayName?.split(' ')[0] || 'Student'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const stats = {
    notes: notes.length,
    summaries: notes.filter(n => n.summary).length,
    flashcards: notes.reduce((a, n) => a + (n.flashcardCount || 0), 0),
    quizzes: notes.reduce((a, n) => a + (n.quizCount || 0), 0),
  }

  const recentNotes = notes.slice(0, 4)

  return (
    <div className="space-y-8 page-enter">
      {/* Hero greeting */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <h2 className="text-2xl font-black text-text">
            {greeting}, <span className="gradient-text">{firstName}!</span> 👋
          </h2>
          <p className="text-text-muted mt-1 text-sm">Ready to level up your studies today?</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 glass-card px-4 py-2">
          <Flame size={16} className="text-warning" />
          <span className="text-sm font-semibold text-text">3 Day Streak</span>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ icon: Icon, label, key, color, bg }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass-card p-5 card-hover"
          >
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-3 ${bg}`}>
              <Icon size={18} className={color} />
            </div>
            <p className="text-2xl font-black text-text">{stats[key]}</p>
            <p className="text-xs text-text-muted mt-0.5">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map(({ icon: Icon, label, to, color, desc }, i) => (
            <motion.button
              key={to}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.07 }}
              onClick={() => navigate(to)}
              className="glass-card p-5 text-left card-hover group"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform`}>
                <Icon size={18} className="text-white" />
              </div>
              <p className="font-semibold text-sm text-text">{label}</p>
              <p className="text-xs text-text-muted mt-0.5">{desc}</p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Recent Notes + Study Tips */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Notes */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider">Recent Notes</h3>
            <button onClick={() => navigate('/notes')} className="text-xs text-primary hover:text-primary-light flex items-center gap-1 transition-colors">
              View all <ArrowRight size={12} />
            </button>
          </div>
          <div className="space-y-2">
            {recentNotes.length ? recentNotes.map((note, i) => {
              const fc = getFileConfig(note.fileType)
              return (
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.06 }}
                  onClick={() => navigate('/notes')}
                  className="glass-card p-4 flex items-center gap-4 card-hover cursor-pointer"
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${fc.bg} border border-current/10`}>
                    <span className={`text-xs font-bold ${fc.color}`}>{fc.label}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text truncate">{note.title}</p>
                    <p className="text-xs text-text-muted">{note.subject} · {timeAgo(note.createdAt)}</p>
                  </div>
                  <div className={`badge ${note.status === 'processed' ? 'bg-success-muted text-success' : 'bg-warning-muted text-warning'}`}>
                    {note.status}
                  </div>
                </motion.div>
              )
            }) : (
              <div className="glass-card p-8 text-center">
                <BookOpen size={24} className="text-text-muted mx-auto mb-2" />
                <p className="text-sm text-text-muted">No notes yet. Upload your first study material!</p>
                <button onClick={() => navigate('/notes')} className="btn-primary mt-3 text-sm px-4 py-2">Upload Now</button>
              </div>
            )}
          </div>
        </div>

        {/* Study Tips */}
        <div>
          <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-3">Study Tips</h3>
          <div className="glass-card p-5 space-y-4">
            {[
              { icon: Clock, tip: 'Use the Pomodoro Technique — 25min focus, 5min break.', color: 'text-primary' },
              { icon: Zap, tip: 'Review flashcards within 24 hours for best retention.', color: 'text-accent' },
              { icon: BarChart2, tip: 'Space out revision — don\'t cram the night before!', color: 'text-success' },
              { icon: Target, tip: 'Quiz yourself before you feel ready — it accelerates learning.', color: 'text-warning' },
            ].map(({ icon: Icon, tip, color }, i) => (
              <div key={i} className="flex items-start gap-3">
                <Icon size={15} className={`${color} flex-shrink-0 mt-0.5`} />
                <p className="text-xs text-text-muted leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>

          {/* Upcoming exam banner */}
          <div className="glass-card p-5 mt-4 border-primary/20 bg-primary-muted/30">
            <div className="flex items-center gap-2 mb-2">
              <Target size={14} className="text-primary" />
              <p className="text-xs font-semibold text-primary">Study Planner</p>
            </div>
            <p className="text-sm text-text font-medium mb-3">Set up your exam schedule</p>
            <button onClick={() => navigate('/planner')} className="text-xs text-primary hover:text-primary-light flex items-center gap-1 transition-colors">
              Configure planner <ArrowRight size={11} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
