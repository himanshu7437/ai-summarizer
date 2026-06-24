import { motion } from 'framer-motion'
import { BarChart2, TrendingUp, Clock, Target, Brain, Layers, Zap } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'

const activityData = [
  { day: 'Mon', minutes: 45, cards: 12, quizzes: 1 },
  { day: 'Tue', minutes: 90, cards: 25, quizzes: 2 },
  { day: 'Wed', minutes: 30, cards: 8, quizzes: 0 },
  { day: 'Thu', minutes: 120, cards: 40, quizzes: 3 },
  { day: 'Fri', minutes: 75, cards: 20, quizzes: 1 },
  { day: 'Sat', minutes: 150, cards: 55, quizzes: 4 },
  { day: 'Sun', minutes: 60, cards: 18, quizzes: 2 },
]

const subjectData = [
  { name: 'CS', value: 40, color: '#7C3AED' },
  { name: 'Chemistry', value: 25, color: '#06B6D4' },
  { name: 'Economics', value: 20, color: '#22C55E' },
  { name: 'Math', value: 15, color: '#F59E0B' },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card px-3 py-2 text-xs text-text border border-border">
      <p className="font-semibold mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  )
}

const statItems = [
  { icon: Clock, label: 'Study Time This Week', value: '9.5 hrs', change: '+18%', color: 'text-primary', bg: 'bg-primary-muted border-primary/20' },
  { icon: Brain, label: 'Quizzes Completed', value: '13', change: '+4', color: 'text-accent', bg: 'bg-accent-muted border-accent/20' },
  { icon: Layers, label: 'Flashcards Reviewed', value: '178', change: '+32', color: 'text-success', bg: 'bg-success-muted border-success/20' },
  { icon: Target, label: 'Avg Quiz Score', value: '74%', change: '+6%', color: 'text-warning', bg: 'bg-warning-muted border-warning/20' },
]

export default function Analytics() {
  return (
    <div className="space-y-6 page-enter">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statItems.map(({ icon: Icon, label, value, change, color, bg }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass-card p-5"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 border ${bg}`}>
              <Icon size={16} className={color} />
            </div>
            <p className="text-2xl font-black text-text">{value}</p>
            <p className="text-xs text-text-muted mt-0.5">{label}</p>
            <p className="text-xs text-success mt-1 flex items-center gap-1">
              <TrendingUp size={10} /> {change} vs last week
            </p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Activity Chart */}
        <div className="lg:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="font-semibold text-text">Study Activity</p>
              <p className="text-xs text-text-muted">Daily study minutes this week</p>
            </div>
            <div className="badge bg-primary-muted text-primary border border-primary/20">
              <Zap size={11} /> This week
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={activityData}>
              <defs>
                <linearGradient id="gradArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="minutes" name="Minutes" stroke="#7C3AED" strokeWidth={2} fill="url(#gradArea)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Subject Distribution */}
        <div className="glass-card p-5">
          <p className="font-semibold text-text mb-1">By Subject</p>
          <p className="text-xs text-text-muted mb-5">Time distribution</p>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={subjectData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="value">
                {subjectData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-3">
            {subjectData.map((s) => (
              <div key={s.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                  <span className="text-xs text-text-muted">{s.name}</span>
                </div>
                <span className="text-xs font-semibold text-text">{s.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly Quiz Performance */}
      <div className="glass-card p-5">
        <p className="font-semibold text-text mb-1">Flashcards & Quizzes</p>
        <p className="text-xs text-text-muted mb-5">Daily breakdown</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={activityData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="day" tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="cards" name="Cards" fill="#7C3AED" radius={[4, 4, 0, 0]} />
            <Bar dataKey="quizzes" name="Quizzes" fill="#06B6D4" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
