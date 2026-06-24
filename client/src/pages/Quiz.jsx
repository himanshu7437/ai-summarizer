import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GraduationCap, Loader2, Sparkles, Trophy, RotateCcw } from 'lucide-react'
import useNotesStore from '../store/notesStore.js'
import { generateQuiz } from '../services/api.js'
import QuizCard from '../components/ui/QuizCard.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import LoadingSkeleton from '../components/ui/LoadingSkeleton.jsx'
import toast from 'react-hot-toast'

const MOCK_QUIZ = [
  {
    question: 'What is the average time complexity of a Binary Search Tree lookup operation?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctIndex: 1,
    explanation: 'In a balanced BST, each comparison eliminates half the remaining nodes, giving O(log n) average case. However worst case is O(n) for unbalanced trees.',
  },
  {
    question: 'Which data structure follows the Last-In-First-Out (LIFO) principle?',
    options: ['Queue', 'Array', 'Stack', 'Linked List'],
    correctIndex: 2,
    explanation: 'A Stack follows LIFO — the last element pushed is the first to be popped. Used in function call stacks, undo mechanisms, and expression evaluation.',
  },
  {
    question: 'What algorithm is best suited for finding the shortest path in an unweighted graph?',
    options: ['DFS', 'BFS', 'Dijkstra\'s', 'Bellman-Ford'],
    correctIndex: 1,
    explanation: 'BFS (Breadth-First Search) naturally finds the shortest path in an unweighted graph because it explores nodes level by level.',
  },
  {
    question: 'What is the space complexity of merge sort?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 2,
    explanation: 'Merge sort requires O(n) extra space for the auxiliary array used in the merge step.',
  },
  {
    question: 'Which of the following is a stable sorting algorithm?',
    options: ['QuickSort', 'HeapSort', 'MergeSort', 'Selection Sort'],
    correctIndex: 2,
    explanation: 'MergeSort is stable — equal elements maintain their relative order. QuickSort and HeapSort are not stable by default.',
  },
]

export default function Quiz() {
  const { notes } = useNotesStore()
  const [selectedNote, setSelectedNote] = useState(notes[0]?.id || '')
  const [difficulty, setDifficulty] = useState('medium')
  const [questions, setQuestions] = useState([])
  const [current, setCurrent] = useState(0)
  const [scores, setScores] = useState([])
  const [loading, setLoading] = useState(false)
  const [quizDone, setQuizDone] = useState(false)
  const [generated, setGenerated] = useState(false)

  const processedNotes = notes.filter((n) => n.status === 'processed')

  const handleGenerate = async () => {
    if (!selectedNote) return toast.error('Select a note first')
    setLoading(true)
    setQuestions([]); setCurrent(0); setScores([]); setQuizDone(false)
    try {
      const res = await generateQuiz(selectedNote, difficulty)
      setQuestions(res.questions)
    } catch {
      await new Promise((r) => setTimeout(r, 1500))
      setQuestions(MOCK_QUIZ)
      toast.success('Quiz generated (Demo mode)')
    } finally {
      setLoading(false)
      setGenerated(true)
    }
  }

  const handleAnswer = (correct) => {
    const newScores = [...scores, correct]
    setScores(newScores)
    setTimeout(() => {
      if (current < questions.length - 1) {
        setCurrent(current + 1)
      } else {
        setQuizDone(true)
      }
    }, 1200)
  }

  const resetQuiz = () => { setCurrent(0); setScores([]); setQuizDone(false) }

  const correctCount = scores.filter(Boolean).length
  const percentage = questions.length ? Math.round((correctCount / questions.length) * 100) : 0

  return (
    <div className="space-y-6 page-enter">
      {/* Config */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-text mb-4 flex items-center gap-2">
          <GraduationCap size={16} className="text-primary" />
          Quiz Generator
        </h3>
        <div className="grid sm:grid-cols-3 gap-3 mb-4">
          <select
            value={selectedNote}
            onChange={(e) => { setSelectedNote(e.target.value); setQuestions([]); setGenerated(false) }}
            className="input-field bg-bg-elevated text-text sm:col-span-2"
            disabled={!processedNotes.length}
          >
            {processedNotes.length
              ? processedNotes.map((n) => <option key={n.id} value={n.id}>{n.title}</option>)
              : <option>No processed notes</option>
            }
          </select>
          <div className="flex gap-1">
            {['easy', 'medium', 'hard'].map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize border transition-all ${
                  difficulty === d
                    ? d === 'easy' ? 'bg-success-muted border-success/30 text-success'
                      : d === 'medium' ? 'bg-warning-muted border-warning/30 text-warning'
                      : 'bg-danger-muted border-danger/30 text-danger'
                    : 'border-border text-text-muted hover:border-border-strong'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <button onClick={handleGenerate} disabled={loading || !processedNotes.length} className="btn-primary flex items-center gap-2 disabled:opacity-50">
          {loading ? <><Loader2 size={15} className="animate-spin" />Generating…</> : <><Sparkles size={15} />Start Quiz</>}
        </button>
      </div>

      {/* Quiz Content */}
      <AnimatePresence mode="wait">
        {loading && (
          <motion.div key="load" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass-card p-6">
            <p className="text-sm font-semibold text-text mb-4 flex items-center gap-2">
              <Loader2 size={15} className="animate-spin text-primary" /> Crafting quiz questions…
            </p>
            <LoadingSkeleton card lines={3} />
          </motion.div>
        )}

        {!loading && quizDone && (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-8 text-center">
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-5 ${
              percentage >= 80 ? 'bg-success-muted border-2 border-success/30' : percentage >= 50 ? 'bg-warning-muted border-2 border-warning/30' : 'bg-danger-muted border-2 border-danger/30'
            }`}>
              <Trophy size={36} className={percentage >= 80 ? 'text-success' : percentage >= 50 ? 'text-warning' : 'text-danger'} />
            </div>
            <h3 className="text-2xl font-black text-text mb-2">
              {percentage >= 80 ? '🎉 Excellent!' : percentage >= 50 ? '👍 Good Effort!' : '📚 Keep Studying!'}
            </h3>
            <p className="text-text-muted mb-2">You scored</p>
            <p className="text-5xl font-black gradient-text mb-1">{percentage}%</p>
            <p className="text-text-muted text-sm mb-6">{correctCount} / {questions.length} correct</p>

            {/* Score breakdown */}
            <div className="flex justify-center gap-4 mb-6">
              <div className="text-center"><p className="text-xl font-bold text-success">{correctCount}</p><p className="text-xs text-text-muted">Correct</p></div>
              <div className="w-px bg-border" />
              <div className="text-center"><p className="text-xl font-bold text-danger">{questions.length - correctCount}</p><p className="text-xs text-text-muted">Incorrect</p></div>
              <div className="w-px bg-border" />
              <div className="text-center"><p className="text-xl font-bold text-text">{questions.length}</p><p className="text-xs text-text-muted">Total</p></div>
            </div>

            <div className="flex justify-center gap-3">
              <button onClick={resetQuiz} className="btn-secondary flex items-center gap-2">
                <RotateCcw size={15} /> Retry Quiz
              </button>
              <button onClick={handleGenerate} className="btn-primary flex items-center gap-2">
                <Sparkles size={15} /> New Quiz
              </button>
            </div>
          </motion.div>
        )}

        {!loading && !quizDone && questions.length > 0 && (
          <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Progress */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                <motion.div
                  animate={{ width: `${((current + 1) / questions.length) * 100}%` }}
                  className="h-full bg-gradient-primary rounded-full"
                />
              </div>
              <span className="text-xs text-text-muted whitespace-nowrap">{current + 1}/{questions.length}</span>
            </div>
            <AnimatePresence mode="wait">
              <QuizCard
                key={current}
                {...questions[current]}
                questionNumber={current + 1}
                total={questions.length}
                onAnswer={handleAnswer}
              />
            </AnimatePresence>
          </motion.div>
        )}

        {!loading && !generated && (
          <EmptyState type="quiz" title="No quiz yet" desc="Select a note, choose difficulty, and click Start Quiz." />
        )}
      </AnimatePresence>
    </div>
  )
}
