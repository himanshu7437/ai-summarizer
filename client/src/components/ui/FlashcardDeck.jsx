import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RotateCcw, ChevronLeft, ChevronRight, Eye } from 'lucide-react'

export default function FlashcardDeck({ cards = [] }) {
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [direction, setDirection] = useState(0)
  const [completed, setCompleted] = useState(new Set())

  if (!cards.length) return null

  const card = cards[index]
  const progress = ((index + 1) / cards.length) * 100

  const go = (dir) => {
    const next = index + dir
    if (next < 0 || next >= cards.length) return
    setDirection(dir)
    setFlipped(false)
    setTimeout(() => setIndex(next), 100)
  }

  const markDone = () => {
    setCompleted((s) => new Set([...s, index]))
    if (index < cards.length - 1) go(1)
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Progress bar */}
      <div className="w-full max-w-lg">
        <div className="flex justify-between text-xs text-text-muted mb-2">
          <span>Card {index + 1} of {cards.length}</span>
          <span>{completed.size} mastered</span>
        </div>
        <div className="h-1.5 bg-bg-elevated rounded-full overflow-hidden">
          <motion.div
            animate={{ width: `${progress}%` }}
            className="h-full bg-gradient-primary rounded-full"
          />
        </div>
      </div>

      {/* Card */}
      <div
        className="w-full max-w-lg cursor-pointer"
        style={{ perspective: 1000 }}
        onClick={() => setFlipped(!flipped)}
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.45, type: 'spring', stiffness: 200, damping: 20 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative"
        >
          {/* Front */}
          <div
            className="glass-card p-8 min-h-[220px] flex flex-col items-center justify-center text-center"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <div className="badge bg-primary-muted text-primary border border-primary/20 mb-4">Question</div>
            <p className="text-lg font-semibold text-text leading-relaxed">{card.question}</p>
            <div className="flex items-center gap-1.5 mt-6 text-xs text-text-muted">
              <Eye size={13} />
              <span>Click to reveal answer</span>
            </div>
          </div>
          {/* Back */}
          <div
            className="glass-card p-8 min-h-[220px] flex flex-col items-center justify-center text-center absolute inset-0 border-primary/30"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <div className="badge bg-success-muted text-success border border-success/20 mb-4">Answer</div>
            <p className="text-base text-text leading-relaxed">{card.answer}</p>
          </div>
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => go(-1)}
          disabled={index === 0}
          className="w-11 h-11 rounded-xl bg-bg-elevated border border-border flex items-center justify-center text-text-muted hover:text-text hover:border-border-strong transition-all disabled:opacity-30"
        >
          <ChevronLeft size={20} />
        </button>

        <button
          onClick={markDone}
          className="btn-primary px-5 py-2.5 text-sm flex items-center gap-2"
        >
          Mark as Mastered
        </button>

        <button
          onClick={() => { setIndex(0); setFlipped(false); setCompleted(new Set()) }}
          className="w-11 h-11 rounded-xl bg-bg-elevated border border-border flex items-center justify-center text-text-muted hover:text-text hover:border-border-strong transition-all"
          title="Restart deck"
        >
          <RotateCcw size={16} />
        </button>

        <button
          onClick={() => go(1)}
          disabled={index === cards.length - 1}
          className="w-11 h-11 rounded-xl bg-bg-elevated border border-border flex items-center justify-center text-text-muted hover:text-text hover:border-border-strong transition-all disabled:opacity-30"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  )
}
