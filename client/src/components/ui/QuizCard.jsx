import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, XCircle, ChevronRight, HelpCircle } from 'lucide-react'

const optionLabels = ['A', 'B', 'C', 'D']

export default function QuizCard({ question, options, correctIndex, explanation, onAnswer, questionNumber, total }) {
  const [selected, setSelected] = useState(null)
  const [revealed, setRevealed] = useState(false)

  const handleSelect = (i) => {
    if (revealed) return
    setSelected(i)
    setRevealed(true)
    onAnswer?.(i === correctIndex)
  }

  const isCorrect = selected === correctIndex

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      className="glass-card p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="badge bg-primary-muted text-primary border border-primary/20">
          <HelpCircle size={12} />
          Question {questionNumber} of {total}
        </div>
        {revealed && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`flex items-center gap-1.5 text-sm font-semibold ${isCorrect ? 'text-success' : 'text-danger'}`}
          >
            {isCorrect
              ? <><CheckCircle2 size={16} /> Correct!</>
              : <><XCircle size={16} /> Incorrect</>
            }
          </motion.div>
        )}
      </div>

      {/* Question */}
      <p className="text-base font-semibold text-text leading-relaxed">{question}</p>

      {/* Options */}
      <div className="space-y-2.5">
        {options.map((opt, i) => {
          let style = 'border-border bg-bg-elevated hover:border-border-strong hover:bg-bg-card'
          if (revealed) {
            if (i === correctIndex) style = 'border-success bg-success-muted'
            else if (i === selected) style = 'border-danger bg-danger-muted'
            else style = 'border-border bg-bg-elevated opacity-50'
          }
          return (
            <motion.button
              key={i}
              whileHover={!revealed ? { x: 4 } : {}}
              onClick={() => handleSelect(i)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all duration-200 ${style}`}
            >
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0
                ${revealed && i === correctIndex ? 'bg-success text-white' : ''}
                ${revealed && i === selected && i !== correctIndex ? 'bg-danger text-white' : ''}
                ${!revealed || (i !== correctIndex && i !== selected) ? 'bg-bg-card border border-border text-text-muted' : ''}
              `}>
                {optionLabels[i]}
              </span>
              <span className="text-sm text-text">{opt}</span>
              {revealed && i === correctIndex && <CheckCircle2 size={15} className="text-success ml-auto" />}
              {revealed && i === selected && i !== correctIndex && <XCircle size={15} className="text-danger ml-auto" />}
            </motion.button>
          )
        })}
      </div>

      {/* Explanation */}
      <AnimatePresence>
        {revealed && explanation && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-accent-muted border border-accent/20 rounded-xl px-4 py-3"
          >
            <p className="text-xs font-semibold text-accent mb-1">Explanation</p>
            <p className="text-sm text-text-muted">{explanation}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
