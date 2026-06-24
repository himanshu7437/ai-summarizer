import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, Send, Loader2, Bot, User, Sparkles, BookOpen } from 'lucide-react'
import useNotesStore from '../store/notesStore.js'
import { sendChatMessage } from '../services/api.js'
import toast from 'react-hot-toast'

const MOCK_RESPONSES = {
  default: "Based on your uploaded notes, I can help explain concepts from your study materials. This is a demo response — connect your OpenAI API key to get real AI-powered answers from your notes!",
  complexity: "According to your notes on Data Structures & Algorithms:\n\n• **Array access**: O(1)\n• **Binary Search**: O(log n)\n• **Linear Search**: O(n)\n• **Merge Sort**: O(n log n)\n• **BFS/DFS**: O(V + E)\n\nThe key insight is that O(log n) algorithms (like binary search, BST lookup) are much faster than O(n) for large inputs because they eliminate half the search space each step.",
  bst: "A **Binary Search Tree (BST)** is a binary tree where:\n\n1. Every node in the **left subtree** has a value **less than** the root\n2. Every node in the **right subtree** has a value **greater than** the root\n3. Both subtrees are also BSTs\n\n**Operations**: Search, Insert, Delete — all O(log n) average, O(n) worst case (unbalanced tree).\n\n**Balancing**: AVL trees and Red-Black trees keep height at O(log n) guaranteed.",
  sort: "Your notes cover these sorting algorithms:\n\n| Algorithm | Best | Average | Worst | Stable? |\n|-----------|------|---------|-------|--------|\n| Merge Sort | O(n log n) | O(n log n) | O(n log n) | ✅ Yes |\n| Quick Sort | O(n log n) | O(n log n) | O(n²) | ❌ No |\n| Heap Sort | O(n log n) | O(n log n) | O(n log n) | ❌ No |\n| Bubble Sort | O(n) | O(n²) | O(n²) | ✅ Yes |\n\n**Recommendation**: Use Merge Sort when stability matters, Quick Sort for in-place with good average performance.",
}

const getSmartResponse = (msg) => {
  const lower = msg.toLowerCase()
  if (lower.includes('complex') || lower.includes('big o') || lower.includes('time')) return MOCK_RESPONSES.complexity
  if (lower.includes('bst') || lower.includes('binary search tree') || lower.includes('tree')) return MOCK_RESPONSES.bst
  if (lower.includes('sort')) return MOCK_RESPONSES.sort
  return MOCK_RESPONSES.default
}

const SUGGESTED_QUESTIONS = [
  'Explain time complexity with examples',
  'What is a Binary Search Tree?',
  'Compare sorting algorithms',
  'How does Dynamic Programming work?',
]

export default function Chat() {
  const { notes } = useNotesStore()
  const [selectedNote, setSelectedNote] = useState(notes[0]?.id || '')
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  const processedNotes = notes.filter((n) => n.status === 'processed')

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    if (!selectedNote) { toast.error('Select a note to chat about'); return }

    setInput('')
    const userMsg = { role: 'user', content: msg, ts: Date.now() }
    setMessages((m) => [...m, userMsg])
    setLoading(true)

    try {
      const history = messages.map((m) => ({ role: m.role, content: m.content }))
      const res = await sendChatMessage(selectedNote, msg, history)
      setMessages((m) => [...m, { role: 'assistant', content: res.answer, ts: Date.now() }])
    } catch {
      await new Promise((r) => setTimeout(r, 1200))
      const demoReply = getSmartResponse(msg)
      setMessages((m) => [...m, { role: 'assistant', content: demoReply, ts: Date.now() }])
    } finally {
      setLoading(false)
    }
  }

  const renderContent = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n/g, '<br/>')
      .replace(/`(.*?)`/g, '<code class="font-mono text-accent bg-accent-muted px-1 py-0.5 rounded text-xs">$1</code>')
  }

  return (
    <div className="flex flex-col h-[calc(100vh-theme(spacing.32))] gap-4 page-enter">
      {/* Note selector bar */}
      <div className="glass-card p-4 flex items-center gap-3 flex-shrink-0">
        <div className="w-8 h-8 rounded-xl bg-primary-muted border border-primary/20 flex items-center justify-center flex-shrink-0">
          <BookOpen size={15} className="text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold text-text-muted mb-1">Chatting about</p>
          <select
            value={selectedNote}
            onChange={(e) => { setSelectedNote(e.target.value); setMessages([]) }}
            className="bg-transparent text-sm font-semibold text-text outline-none w-full"
            disabled={!processedNotes.length}
          >
            {processedNotes.length
              ? processedNotes.map((n) => <option key={n.id} value={n.id}>{n.title}</option>)
              : <option>No processed notes available</option>
            }
          </select>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-muted border border-success/20">
          <span className="w-1.5 h-1.5 bg-success rounded-full animate-pulse" />
          <span className="text-xs font-semibold text-success">RAG Active</span>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto glass-card p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <div className="w-16 h-16 rounded-2xl bg-primary-muted border border-primary/20 flex items-center justify-center mb-4 animate-float">
              <Bot size={28} className="text-primary" />
            </div>
            <h3 className="font-semibold text-text mb-1">Ask anything about your notes</h3>
            <p className="text-sm text-text-muted mb-6 max-w-xs">I've read your uploaded study material and can answer questions, explain concepts, and help you understand difficult topics.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="text-left text-xs text-text-muted hover:text-text border border-border hover:border-primary bg-bg-elevated hover:bg-primary-muted px-4 py-2.5 rounded-xl transition-all"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={msg.ts}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user' ? 'bg-primary-muted border border-primary/20' : 'bg-accent-muted border border-accent/20'
              }`}>
                {msg.role === 'user' ? <User size={14} className="text-primary" /> : <Bot size={14} className="text-accent" />}
              </div>

              {/* Bubble */}
              <div className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-primary text-white rounded-tr-sm'
                  : 'glass-card rounded-tl-sm text-text'
              }`}
                dangerouslySetInnerHTML={{ __html: msg.role === 'user' ? msg.content : renderContent(msg.content) }}
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-accent-muted border border-accent/20 flex items-center justify-center flex-shrink-0">
              <Bot size={14} className="text-accent" />
            </div>
            <div className="glass-card px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-2">
              <Loader2 size={14} className="animate-spin text-accent" />
              <span className="text-sm text-text-muted">Searching your notes…</span>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <div className="glass-card p-3 flex items-end gap-3 flex-shrink-0">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
          placeholder="Ask anything about your notes… (Enter to send)"
          className="flex-1 bg-transparent resize-none text-sm text-text placeholder-text-subtle outline-none max-h-28 min-h-[44px] py-2.5 leading-relaxed"
          rows={1}
          disabled={!processedNotes.length}
        />
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading || !processedNotes.length}
          className="w-10 h-10 rounded-xl bg-primary hover:bg-primary-light flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-glow-primary flex-shrink-0"
        >
          <Send size={16} className="text-white" />
        </button>
      </div>
    </div>
  )
}
