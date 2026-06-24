import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Layers, Loader2, Sparkles } from 'lucide-react'
import useNotesStore from '../store/notesStore.js'
import { generateFlashcards } from '../services/api.js'
import FlashcardDeck from '../components/ui/FlashcardDeck.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import LoadingSkeleton from '../components/ui/LoadingSkeleton.jsx'
import toast from 'react-hot-toast'

const MOCK_FLASHCARDS = [
  { question: 'What is the time complexity of accessing an element in an array?', answer: 'O(1) — Constant time, as arrays use direct index-based memory access.' },
  { question: 'What is a Binary Search Tree (BST)?', answer: 'A tree where each node\'s left subtree contains smaller values and right subtree contains larger values. Average search time: O(log n).' },
  { question: 'What is the difference between BFS and DFS?', answer: 'BFS uses a queue and explores level by level (shortest path). DFS uses a stack/recursion and explores depth-first (used for backtracking).' },
  { question: 'What is Dynamic Programming?', answer: 'Solving complex problems by breaking them into overlapping subproblems and storing results (memoization) to avoid redundant computation.' },
  { question: 'What is the Master Theorem used for?', answer: 'Analyzing time complexity of divide-and-conquer algorithms. T(n) = aT(n/b) + f(n).' },
  { question: 'What is amortized analysis?', answer: 'Averaging the time taken per operation over a sequence of operations. Used to analyze dynamic arrays — amortized O(1) per push.' },
  { question: 'Difference between Stack and Queue?', answer: 'Stack is LIFO (Last In, First Out) — push/pop from top. Queue is FIFO (First In, First Out) — enqueue at back, dequeue from front.' },
  { question: 'What is a Hash Collision?', answer: 'When two different keys hash to the same index. Resolved via Chaining (linked list at each bucket) or Open Addressing (linear/quadratic probing).' },
]

export default function Flashcards() {
  const { notes } = useNotesStore()
  const [selectedNote, setSelectedNote] = useState(notes[0]?.id || '')
  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(false)
  const [generated, setGenerated] = useState(false)

  const processedNotes = notes.filter((n) => n.status === 'processed')

  const handleGenerate = async () => {
    if (!selectedNote) return toast.error('Select a note first')
    setLoading(true)
    setCards([])
    try {
      const res = await generateFlashcards(selectedNote)
      setCards(res.flashcards)
    } catch {
      await new Promise((r) => setTimeout(r, 1500))
      setCards(MOCK_FLASHCARDS)
      toast.success('Flashcards generated (Demo mode)')
    } finally {
      setLoading(false)
      setGenerated(true)
    }
  }

  return (
    <div className="space-y-6 page-enter">
      {/* Generator panel */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-text mb-4 flex items-center gap-2">
          <Layers size={16} className="text-primary" />
          Generate Flashcards
        </h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedNote}
            onChange={(e) => { setSelectedNote(e.target.value); setCards([]); setGenerated(false) }}
            className="input-field flex-1 bg-bg-elevated text-text"
            disabled={!processedNotes.length}
          >
            {processedNotes.length
              ? processedNotes.map((n) => <option key={n.id} value={n.id}>{n.title}</option>)
              : <option>No processed notes</option>
            }
          </select>
          <button
            onClick={handleGenerate}
            disabled={loading || !processedNotes.length}
            className="btn-primary flex items-center gap-2 whitespace-nowrap disabled:opacity-50"
          >
            {loading ? <><Loader2 size={15} className="animate-spin" />Generating…</> : <><Sparkles size={15} />Generate Cards</>}
          </button>
        </div>
      </div>

      {/* State rendering */}
      <AnimatePresence mode="wait">
        {loading && (
          <motion.div key="load" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass-card p-6">
            <p className="text-sm font-semibold text-text mb-4 flex items-center gap-2">
              <Loader2 size={15} className="animate-spin text-primary" />
              Creating flashcards from your notes…
            </p>
            <LoadingSkeleton card lines={2} />
          </motion.div>
        )}

        {!loading && cards.length > 0 && (
          <motion.div key="cards" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-text-muted"><span className="text-text font-bold">{cards.length}</span> flashcards generated</p>
              <button onClick={handleGenerate} className="text-xs text-primary hover:text-primary-light flex items-center gap-1 transition-colors">
                <Sparkles size={12} /> Regenerate
              </button>
            </div>
            <FlashcardDeck cards={cards} />
          </motion.div>
        )}

        {!loading && !generated && (
          <EmptyState type="flash" title="No flashcards yet" desc="Select a note and click Generate Cards to create your revision deck." />
        )}
      </AnimatePresence>
    </div>
  )
}
