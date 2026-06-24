import { useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Clock, Target, Plus, Trash2, BookOpen, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const defaultPlan = [
  { id: 1, subject: 'Data Structures', hours: 2, day: 'Mon', completed: true },
  { id: 2, subject: 'Algorithms', hours: 1.5, day: 'Tue', completed: false },
  { id: 3, subject: 'Organic Chemistry', hours: 2, day: 'Wed', completed: false },
  { id: 4, subject: 'Microeconomics', hours: 1, day: 'Thu', completed: false },
  { id: 5, subject: 'Data Structures', hours: 1, day: 'Fri', completed: false },
  { id: 6, subject: 'Full Revision', hours: 3, day: 'Sat', completed: false },
]

export default function Planner() {
  const [plan, setPlan] = useState(defaultPlan)
  const [examDate, setExamDate] = useState('')
  const [newSubject, setNewSubject] = useState('')
  const [newHours, setNewHours] = useState('')
  const [newDay, setNewDay] = useState('Mon')

  const totalHours = plan.reduce((a, s) => a + s.hours, 0)
  const completedHours = plan.filter(s => s.completed).reduce((a, s) => a + s.hours, 0)
  const progressPct = totalHours ? Math.round((completedHours / totalHours) * 100) : 0

  const daysUntilExam = examDate
    ? Math.max(0, Math.ceil((new Date(examDate) - new Date()) / 86400000))
    : null

  const addSession = () => {
    if (!newSubject.trim() || !newHours) return toast.error('Fill in subject and hours')
    setPlan((p) => [...p, { id: Date.now(), subject: newSubject, hours: parseFloat(newHours), day: newDay, completed: false }])
    setNewSubject(''); setNewHours('')
    toast.success('Session added!')
  }

  const toggleDone = (id) => {
    setPlan((p) => p.map((s) => s.id === id ? { ...s, completed: !s.completed } : s))
  }

  const removeSession = (id) => {
    setPlan((p) => p.filter((s) => s.id !== id))
  }

  return (
    <div className="space-y-6 page-enter">
      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Hours', value: `${totalHours}h`, icon: Clock, color: 'text-primary', bg: 'bg-primary-muted border-primary/20' },
          { label: 'Completed', value: `${completedHours}h`, icon: CheckCircle2, color: 'text-success', bg: 'bg-success-muted border-success/20' },
          { label: 'Progress', value: `${progressPct}%`, icon: Target, color: 'text-accent', bg: 'bg-accent-muted border-accent/20' },
          { label: 'Days Left', value: daysUntilExam ?? '—', icon: Calendar, color: 'text-warning', bg: 'bg-warning-muted border-warning/20' },
        ].map(({ label, value, icon: Icon, color, bg }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="glass-card p-5"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 border ${bg}`}>
              <Icon size={16} className={color} />
            </div>
            <p className="text-2xl font-black text-text">{value}</p>
            <p className="text-xs text-text-muted">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Overall Progress */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-text">Weekly Progress</p>
          <span className="text-sm font-bold text-primary">{progressPct}%</span>
        </div>
        <div className="h-2 bg-bg-elevated rounded-full overflow-hidden">
          <motion.div animate={{ width: `${progressPct}%` }} className="h-full bg-gradient-primary rounded-full" />
        </div>
      </div>

      {/* Exam Date + Add Session */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <label className="block text-xs font-semibold text-text-muted mb-2">Exam Date</label>
          <input
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            className="input-field bg-bg-elevated text-text"
          />
          {daysUntilExam !== null && (
            <p className={`text-sm font-semibold mt-2 ${daysUntilExam <= 3 ? 'text-danger' : daysUntilExam <= 7 ? 'text-warning' : 'text-success'}`}>
              {daysUntilExam === 0 ? '🚨 Exam today!' : `📅 ${daysUntilExam} days remaining`}
            </p>
          )}
        </div>

        <div className="glass-card p-5">
          <p className="text-xs font-semibold text-text-muted mb-3">Add Study Session</p>
          <div className="space-y-2">
            <div className="flex gap-2">
              <input value={newSubject} onChange={(e) => setNewSubject(e.target.value)} placeholder="Subject" className="input-field flex-1 text-sm py-2" />
              <input value={newHours} onChange={(e) => setNewHours(e.target.value)} placeholder="hrs" type="number" min="0.5" max="8" step="0.5" className="input-field w-16 text-sm py-2" />
            </div>
            <div className="flex gap-2">
              <select value={newDay} onChange={(e) => setNewDay(e.target.value)} className="input-field flex-1 text-sm py-2 bg-bg-elevated text-text">
                {DAYS.map((d) => <option key={d}>{d}</option>)}
              </select>
              <button onClick={addSession} className="btn-primary px-4 py-2 text-sm flex items-center gap-1.5">
                <Plus size={14} /> Add
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Schedule */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-text mb-4 flex items-center gap-2">
          <BookOpen size={15} className="text-primary" /> Weekly Schedule
        </h3>
        <div className="grid grid-cols-7 gap-1 mb-4">
          {DAYS.map((day) => {
            const daySessions = plan.filter((s) => s.day === day)
            const hrs = daySessions.reduce((a, s) => a + s.hours, 0)
            return (
              <div key={day} className="text-center">
                <p className="text-xs text-text-muted mb-1">{day}</p>
                <div className={`h-12 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                  hrs === 0 ? 'bg-bg-elevated text-text-subtle' :
                  hrs <= 1.5 ? 'bg-success-muted text-success' :
                  hrs <= 3 ? 'bg-warning-muted text-warning' : 'bg-danger-muted text-danger'
                }`}>
                  {hrs > 0 ? `${hrs}h` : '—'}
                </div>
              </div>
            )
          })}
        </div>

        {/* Session List */}
        <div className="space-y-2 mt-4">
          {plan.map((session) => (
            <motion.div
              key={session.id}
              layout
              className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                session.completed ? 'border-success/20 bg-success-muted/30 opacity-70' : 'border-border bg-bg-elevated hover:border-border-strong'
              }`}
            >
              <button onClick={() => toggleDone(session.id)} className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${session.completed ? 'bg-success border-success' : 'border-border hover:border-success'}`}>
                {session.completed && <CheckCircle2 size={12} className="text-white" />}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${session.completed ? 'line-through text-text-muted' : 'text-text'}`}>{session.subject}</p>
                <p className="text-xs text-text-muted">{session.day} · {session.hours}h</p>
              </div>
              <button onClick={() => removeSession(session.id)} className="w-7 h-7 rounded-lg hover:bg-danger-muted flex items-center justify-center text-text-subtle hover:text-danger transition-all">
                <Trash2 size={13} />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
