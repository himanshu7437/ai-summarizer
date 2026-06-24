import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Bell, Search, Sparkles } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import useAuthStore from '../../store/authStore.js'
import { getInitials } from '../../utils/helpers.js'

const routeTitles = {
  '/dashboard':  { title: 'Dashboard',    subtitle: 'Your study command center' },
  '/notes':      { title: 'My Notes',     subtitle: 'Upload and manage your study materials' },
  '/summarize':  { title: 'AI Summarize', subtitle: 'Turn documents into smart study notes' },
  '/flashcards': { title: 'Flashcards',   subtitle: 'Swipe through your revision cards' },
  '/quiz':       { title: 'Quiz Mode',    subtitle: 'Test your knowledge with AI-generated quizzes' },
  '/chat':       { title: 'AI Chat',      subtitle: 'Ask questions about your uploaded notes' },
  '/planner':    { title: 'Study Planner',subtitle: 'Plan your revision schedule' },
  '/analytics':  { title: 'Analytics',    subtitle: 'Track your study progress' },
  '/settings':   { title: 'Settings',     subtitle: 'Manage your preferences' },
}

export default function Navbar() {
  const location = useLocation()
  const { user, isDemo } = useAuthStore()
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const route = routeTitles[location.pathname] || { title: 'AI Study Buddy', subtitle: '' }

  return (
    <header className="h-16 bg-bg-card border-b border-border flex items-center justify-between px-6 flex-shrink-0 sticky top-0 z-10">
      {/* Page Title */}
      <div>
        <h1 className="text-base font-bold text-text leading-none">{route.title}</h1>
        <p className="text-xs text-text-muted mt-0.5">{route.subtitle}</p>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {/* Demo Banner */}
        {isDemo && (
          <div className="hidden sm:flex items-center gap-1.5 bg-warning-muted border border-warning/20 px-3 py-1 rounded-full">
            <Sparkles size={12} className="text-warning" />
            <span className="text-xs font-semibold text-warning">Demo Mode</span>
          </div>
        )}

        {/* Search */}
        <AnimatePresence>
          {searchOpen ? (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 220, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onBlur={() => { setSearchOpen(false); setSearchQuery('') }}
                placeholder="Search notes…"
                className="w-full bg-bg-elevated border border-border rounded-xl px-3 py-1.5 text-sm text-text placeholder-text-subtle outline-none focus:border-primary transition-colors"
              />
            </motion.div>
          ) : (
            <button
              onClick={() => setSearchOpen(true)}
              className="w-9 h-9 rounded-xl bg-bg-elevated border border-border flex items-center justify-center text-text-muted hover:text-text hover:border-border-strong transition-all"
            >
              <Search size={16} />
            </button>
          )}
        </AnimatePresence>

        {/* Notifications */}
        <button className="relative w-9 h-9 rounded-xl bg-bg-elevated border border-border flex items-center justify-center text-text-muted hover:text-text hover:border-border-strong transition-all">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
        </button>

        {/* Avatar */}
        <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center text-white text-xs font-bold cursor-pointer overflow-hidden">
          {user?.photoURL
            ? <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
            : getInitials(user?.displayName || user?.email)
          }
        </div>
      </div>
    </header>
  )
}
