import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight,
  BookOpen, Brain, Zap, Globe,
} from 'lucide-react'
import {
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signInWithPopup, updateProfile,
} from 'firebase/auth'
import { auth, googleProvider } from '../services/firebase.js'
import useAuthStore from '../store/authStore.js'
import toast from 'react-hot-toast'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const registerSchema = loginSchema.extend({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

const features = [
  { icon: Brain, label: 'AI Summaries', desc: 'Convert notes to smart study material' },
  { icon: BookOpen, label: 'Flashcards', desc: 'Auto-generated revision cards' },
  { icon: Zap, label: 'Instant Quizzes', desc: 'Test your knowledge instantly' },
]

export default function Login() {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const { setUser, setDemo } = useAuthStore()
  const navigate = useNavigate()

  const schema = mode === 'login' ? loginSchema : registerSchema
  const { register, handleSubmit, formState: { errors }, reset } = useForm({ resolver: zodResolver(schema) })

  const onSuccess = (user) => {
    setUser({ uid: user.uid, email: user.email, displayName: user.displayName, photoURL: user.photoURL })
    toast.success(`Welcome${user.displayName ? ', ' + user.displayName.split(' ')[0] : ''}! 🎉`)
    navigate('/dashboard')
  }

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      if (!auth) throw new Error('Firebase not configured')
      if (mode === 'login') {
        const { user } = await signInWithEmailAndPassword(auth, data.email, data.password)
        onSuccess(user)
      } else {
        const { user } = await createUserWithEmailAndPassword(auth, data.email, data.password)
        await updateProfile(user, { displayName: data.name })
        onSuccess({ ...user, displayName: data.name })
      }
    } catch (err) {
      const msg = err.code === 'auth/user-not-found' ? 'No account found'
        : err.code === 'auth/wrong-password' ? 'Incorrect password'
        : err.code === 'auth/email-already-in-use' ? 'Email already in use'
        : err.message.includes('not configured') ? 'Firebase not configured — use Demo Mode'
        : 'Authentication failed'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setLoading(true)
    try {
      if (!auth || !googleProvider) throw new Error('not configured')
      const { user } = await signInWithPopup(auth, googleProvider)
      onSuccess(user)
    } catch {
      toast.error('Google sign-in failed — use Demo Mode')
    } finally {
      setLoading(false)
    }
  }

  const handleDemo = () => {
    setDemo()
    toast.success('Entered Demo Mode 🚀')
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen mesh-bg flex">
      {/* Left Panel — Features */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] p-12 border-r border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center glow-primary">
            <Sparkles size={20} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-text leading-none">AI Study Buddy</p>
            <p className="text-xs text-text-muted">Turn notes into understanding</p>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-4xl font-black text-text leading-tight mb-4">
              Study smarter,<br />
              <span className="gradient-text">not harder.</span>
            </h2>
            <p className="text-text-muted text-base leading-relaxed">
              Your AI-powered academic companion. Upload study materials and get instant summaries, quizzes, flashcards, and an AI tutor that knows your notes.
            </p>
          </div>

          <div className="space-y-4">
            {features.map(({ icon: Icon, label, desc }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.15 }}
                className="flex items-center gap-4 glass-card p-4"
              >
                <div className="w-10 h-10 rounded-xl bg-primary-muted border border-primary/20 flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-text text-sm">{label}</p>
                  <p className="text-xs text-text-muted">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <p className="text-xs text-text-subtle">© 2025 AI Study Buddy. Built for learners.</p>
      </div>

      {/* Right Panel — Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <div className="flex lg:hidden items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <Sparkles size={16} className="text-white" />
            </div>
            <span className="font-bold text-text">AI Study Buddy</span>
          </div>

          <div className="glass-card p-8">
            {/* Toggle */}
            <div className="flex bg-bg-elevated rounded-xl p-1 mb-6">
              {['login', 'register'].map((m) => (
                <button
                  key={m}
                  onClick={() => { setMode(m); reset() }}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    mode === m ? 'bg-primary text-white shadow-glow-primary' : 'text-text-muted hover:text-text'
                  }`}
                >
                  {m === 'login' ? 'Sign In' : 'Sign Up'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-text-muted mb-1.5">Full Name</label>
                  <input
                    {...register('name')}
                    placeholder="Alex Johnson"
                    className="input-field"
                  />
                  {errors.name && <p className="text-xs text-danger mt-1">{errors.name.message}</p>}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1.5">Email</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle" />
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="you@university.edu"
                    className="input-field pl-9"
                  />
                </div>
                {errors.email && <p className="text-xs text-danger mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1.5">Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle" />
                  <input
                    {...register('password')}
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="input-field pl-9 pr-9"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-subtle hover:text-text transition-colors">
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-danger mt-1">{errors.password.message}</p>}
              </div>
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-text-muted mb-1.5">Confirm Password</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle" />
                    <input {...register('confirmPassword')} type="password" placeholder="••••••••" className="input-field pl-9" />
                  </div>
                  {errors.confirmPassword && <p className="text-xs text-danger mt-1">{errors.confirmPassword.message}</p>}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-text-subtle">or continue with</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {/* Google */}
            <button
              onClick={handleGoogle}
              disabled={loading}
              className="btn-secondary w-full flex items-center justify-center gap-2 mb-3"
            >
              <Globe size={16} />
              Google
            </button>

            {/* Demo Mode */}
            <button
              onClick={handleDemo}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-accent hover:bg-accent-muted border border-accent/20 hover:border-accent/40 transition-all"
            >
              <Sparkles size={15} />
              Try Demo Mode (No signup needed)
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
