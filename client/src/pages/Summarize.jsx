import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, Loader2, Copy, Download, CheckCheck, FileText } from 'lucide-react'
import useNotesStore from '../store/notesStore.js'
import { generateSummary } from '../services/api.js'
import { MOCK_SUMMARY, SUMMARY_MODES } from '../utils/mockData.js'
import EmptyState from '../components/ui/EmptyState.jsx'
import LoadingSkeleton from '../components/ui/LoadingSkeleton.jsx'
import toast from 'react-hot-toast'

// Simple markdown to HTML renderer
const renderMarkdown = (text) => {
  if (!text) return ''
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/## (.*?)$/gm, '<h3 class="text-base font-bold text-text mt-5 mb-2">$1</h3>')
    .replace(/^• (.*?)$/gm, '<li class="ml-4 list-disc">$1</li>')
    .replace(/^⚡ (.*?)$/gm, '<p class="flex gap-2"><span>⚡</span><span>$1</span></p>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>')
    .replace(/`(.*?)`/g, '<code class="font-mono text-accent bg-accent-muted px-1.5 py-0.5 rounded text-xs">$1</code>')
}

export default function Summarize() {
  const { notes } = useNotesStore()
  const [selectedNote, setSelectedNote] = useState(notes[0]?.id || '')
  const [mode, setMode] = useState('quick')
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const processedNotes = notes.filter((n) => n.status === 'processed')

  const handleGenerate = async () => {
    if (!selectedNote) return toast.error('Please select a note first')
    setLoading(true)
    setSummary('')
    try {
      const res = await generateSummary(selectedNote, mode)
      setSummary(res.summary)
    } catch {
      // Demo mode — use mock data
      await new Promise((r) => setTimeout(r, 1800))
      setSummary(MOCK_SUMMARY[mode])
      toast.success('Generated (Demo mode)')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(summary)
    setCopied(true)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const blob = new Blob([summary], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `summary-${mode}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6 page-enter">
      {/* Config Panel */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-text mb-4 flex items-center gap-2">
          <Brain size={16} className="text-primary" />
          Configure AI Summary
        </h3>
        <div className="grid sm:grid-cols-2 gap-4 mb-5">
          {/* Note selector */}
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1.5">Select Note</label>
            {processedNotes.length === 0 ? (
              <div className="input-field text-text-muted text-sm">No processed notes available</div>
            ) : (
              <select
                value={selectedNote}
                onChange={(e) => setSelectedNote(e.target.value)}
                className="input-field bg-bg-elevated text-text"
              >
                {processedNotes.map((n) => (
                  <option key={n.id} value={n.id}>{n.title}</option>
                ))}
              </select>
            )}
          </div>

          {/* Summary mode */}
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1.5">Summary Mode</label>
            <div className="grid grid-cols-2 gap-2">
              {SUMMARY_MODES.map(({ key, label, icon }) => (
                <button
                  key={key}
                  onClick={() => setMode(key)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all
                    ${mode === key ? 'bg-primary-muted border-primary/30 text-primary' : 'border-border text-text-muted hover:border-border-strong hover:text-text'}`}
                >
                  <span>{icon}</span>
                  <span className="font-medium text-xs">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !processedNotes.length}
          className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <><Loader2 size={16} className="animate-spin" /> Generating…</>
          ) : (
            <><Brain size={16} /> Generate Summary</>
          )}
        </button>
      </div>

      {/* Output */}
      <AnimatePresence mode="wait">
        {loading && (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass-card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-xl bg-primary-muted border border-primary/20 flex items-center justify-center">
                <Loader2 size={16} className="text-primary animate-spin" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text">AI is reading your notes…</p>
                <p className="text-xs text-text-muted">This takes a few seconds</p>
              </div>
            </div>
            <LoadingSkeleton lines={8} />
          </motion.div>
        )}

        {!loading && summary && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-primary-muted border border-primary/20 flex items-center justify-center">
                  <FileText size={15} className="text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-text">
                    {SUMMARY_MODES.find((m) => m.key === mode)?.label}
                  </p>
                  <p className="text-xs text-text-muted">AI-generated · {summary.length} characters</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={handleCopy} className="btn-secondary px-3 py-2 text-xs flex items-center gap-1.5">
                  {copied ? <CheckCheck size={13} className="text-success" /> : <Copy size={13} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button onClick={handleDownload} className="btn-secondary px-3 py-2 text-xs flex items-center gap-1.5">
                  <Download size={13} /> Download
                </button>
              </div>
            </div>

            <div
              className="prose prose-sm max-w-none text-text-muted leading-relaxed space-y-1 font-mono text-sm"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(summary) }}
            />
          </motion.div>
        )}

        {!loading && !summary && (
          <EmptyState
            type="notes"
            title="No summary yet"
            desc="Select a note and a mode above, then click Generate Summary."
          />
        )}
      </AnimatePresence>
    </div>
  )
}
