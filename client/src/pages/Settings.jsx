import { useState } from 'react'
import { motion } from 'framer-motion'
import { Settings as SettingsIcon, User, Bell, Shield, Palette, Save, CheckCircle2 } from 'lucide-react'
import useAuthStore from '../store/authStore.js'
import toast from 'react-hot-toast'

export default function Settings() {
  const { user } = useAuthStore()
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({
    displayName: user?.displayName || '',
    email: user?.email || '',
    notifications: true,
    quizReminders: true,
    streakReminders: false,
    theme: 'dark',
    summaryMode: 'detailed',
    quizDifficulty: 'medium',
  })

  const handleSave = () => {
    setSaved(true)
    toast.success('Settings saved!')
    setTimeout(() => setSaved(false), 2000)
  }

  const toggle = (key) => setForm((f) => ({ ...f, [key]: !f[key] }))

  const Toggle = ({ k, label, desc }) => (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div>
        <p className="text-sm font-medium text-text">{label}</p>
        {desc && <p className="text-xs text-text-muted">{desc}</p>}
      </div>
      <button
        onClick={() => toggle(k)}
        className={`relative w-11 h-6 rounded-full transition-all duration-300 ${form[k] ? 'bg-primary' : 'bg-bg-elevated border border-border'}`}
      >
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${form[k] ? 'left-6' : 'left-1'}`} />
      </button>
    </div>
  )

  const sections = [
    {
      icon: User, label: 'Profile', color: 'text-primary', bg: 'bg-primary-muted border-primary/20',
      content: (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1.5">Display Name</label>
            <input value={form.displayName} onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1.5">Email Address</label>
            <input value={form.email} type="email" onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className="input-field" />
          </div>
        </div>
      ),
    },
    {
      icon: Bell, label: 'Notifications', color: 'text-accent', bg: 'bg-accent-muted border-accent/20',
      content: (
        <div>
          <Toggle k="notifications" label="Push Notifications" desc="Allow browser notifications" />
          <Toggle k="quizReminders" label="Quiz Reminders" desc="Remind me to take daily quizzes" />
          <Toggle k="streakReminders" label="Streak Alerts" desc="Alert when streak is at risk" />
        </div>
      ),
    },
    {
      icon: Palette, label: 'Preferences', color: 'text-success', bg: 'bg-success-muted border-success/20',
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-2">Default Summary Mode</label>
            <div className="grid grid-cols-2 gap-2">
              {['quick', 'detailed', 'exam', 'formula'].map((m) => (
                <button key={m} onClick={() => setForm((f) => ({ ...f, summaryMode: m }))}
                  className={`py-2 rounded-xl text-xs font-semibold capitalize border transition-all ${form.summaryMode === m ? 'bg-success-muted border-success/30 text-success' : 'border-border text-text-muted hover:border-border-strong'}`}>
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-2">Default Quiz Difficulty</label>
            <div className="flex gap-2">
              {['easy', 'medium', 'hard'].map((d) => (
                <button key={d} onClick={() => setForm((f) => ({ ...f, quizDifficulty: d }))}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize border transition-all ${form.quizDifficulty === d ? 'bg-success-muted border-success/30 text-success' : 'border-border text-text-muted hover:border-border-strong'}`}>
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      icon: Shield, label: 'Security', color: 'text-warning', bg: 'bg-warning-muted border-warning/20',
      content: (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1.5">New Password</label>
            <input type="password" placeholder="••••••••" className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1.5">Confirm Password</label>
            <input type="password" placeholder="••••••••" className="input-field" />
          </div>
          <button className="btn-secondary text-sm px-4 py-2">Update Password</button>
        </div>
      ),
    },
  ]

  return (
    <div className="max-w-2xl space-y-4 page-enter">
      {sections.map(({ icon: Icon, label, color, bg, content }, i) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${bg}`}>
              <Icon size={16} className={color} />
            </div>
            <p className="font-semibold text-text">{label}</p>
          </div>
          {content}
        </motion.div>
      ))}

      <button
        onClick={handleSave}
        className="btn-primary flex items-center gap-2"
      >
        {saved ? <><CheckCircle2 size={16} /> Saved!</> : <><Save size={16} /> Save Changes</>}
      </button>
    </div>
  )
}
