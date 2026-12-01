// src/components/AuthModal.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function AuthModal({ mode = 'signup', onClose }) {
  const { signUp, signIn, user, resetPassword } = useAuth()
  const [tab, setTab] = useState(mode)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  // Close automatically when auth state changes (user signs in)
  useEffect(() => {
    if (user) onClose()
  }, [user])

  const [form, setForm] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    college: '', course: '', semester: '',
  })

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((err) => ({ ...err, [key]: '' }))
  }

  // ── Validation ──
  const validate = () => {
    const e = {}
    if (tab === 'signup') {
      if (!form.fullName.trim()) e.fullName = 'Full name is required.'
      if (!form.college.trim()) e.college = 'College is required.'
      if (form.password !== form.confirmPassword)
        e.confirmPassword = 'Passwords do not match.'
    }
    if (!form.email.trim()) e.email = 'Email is required.'
    if (!/\S+@\S+\.\S+/.test(form.email))
      e.email = 'Enter a valid email.'
    if (!form.password) e.password = 'Password is required.'
    if (form.password.length < 6) e.password = 'Minimum 6 characters.'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    setLoading(true)
    try {
      if (tab === 'signup') {
        const { data, error } = await signUp(form)
        if (error) {
          toast.error(error.message)
        } else if (data?.user && !data.session) {
          // Email confirmation required
          toast.success(
            '✉️ Check your email! Click the confirmation link to activate your account.',
            { duration: 6000 }
          )
          onClose()
        } else {
          toast.success('Account created! Welcome to NextStep AI 🎉')
          onClose()
        }
      } else {
        const { error } = await signIn({ email: form.email, password: form.password })
        if (error) {
          if (error.message.includes('Email not confirmed')) {
            toast.error('Please confirm your email first. Check your inbox.', { duration: 5000 })
          } else if (error.message.includes('Invalid login credentials')) {
            toast.error('Wrong email or password. Please try again.')
          } else {
            toast.error(error.message)
          }
        } else {
          toast.success('Welcome back! 🎉')
          // onClose handled by useEffect above
        }
      }
    } catch (err) {
      toast.error(err?.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const switchTab = (t) => {
    setTab(t)
    setErrors({})
    setForm((f) => ({ ...f, password: '', confirmPassword: '' }))
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>

        <div className="modal-logo" style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem', color: '#F7931A' }}>
          <h2 style={{ margin: 0, textAlign: 'center' }}><b>Nextstep.ai</b></h2>
        </div>

        {/* Tabs */}
        <div className="modal-tabs">
          <button
            type="button"
            className={`modal-tab${tab === 'signup' ? ' active' : ''}`}
            onClick={() => switchTab('signup')}
          >
            Create Account
          </button>
          <button
            type="button"
            className={`modal-tab${tab === 'signin' ? ' active' : ''}`}
            onClick={() => switchTab('signin')}
          >
            Sign In
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>

          {/* ── Sign-Up only fields ── */}
          {tab === 'signup' && (
            <>
              <div className="field-group">
                <input
                  className={`input-field${errors.fullName ? ' input-error' : ''}`}
                  type="text"
                  placeholder="Full Name *"
                  value={form.fullName}
                  onChange={set('fullName')}
                  autoComplete="name"
                />
                {errors.fullName && <p className="field-error">{errors.fullName}</p>}
              </div>

              <div className="field-group">
                <input
                  className={`input-field${errors.college ? ' input-error' : ''}`}
                  type="text"
                  placeholder="College / University *"
                  value={form.college}
                  onChange={set('college')}
                />
                {errors.college && <p className="field-error">{errors.college}</p>}
              </div>

              <div className="input-row">
                <input
                  className="input-field"
                  type="text"
                  placeholder="Course"
                  value={form.course}
                  onChange={set('course')}
                />
                <input
                  className="input-field"
                  type="text"
                  placeholder="Semester"
                  value={form.semester}
                  onChange={set('semester')}
                />
              </div>
            </>
          )}

          {/* ── Common fields ── */}
          <div className="field-group">
            <input
              className={`input-field${errors.email ? ' input-error' : ''}`}
              type="email"
              placeholder="Email address *"
              value={form.email}
              onChange={set('email')}
              autoComplete="email"
            />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          <div className="field-group">
            <input
              className={`input-field${errors.password ? ' input-error' : ''}`}
              type="password"
              placeholder="Password * (min 6 chars)"
              value={form.password}
              onChange={set('password')}
              autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
            />
            {errors.password && <p className="field-error">{errors.password}</p>}
          </div>

          {tab === 'signup' && (
            <div className="field-group">
              <input
                className={`input-field${errors.confirmPassword ? ' input-error' : ''}`}
                type="password"
                placeholder="Confirm Password *"
                value={form.confirmPassword}
                onChange={set('confirmPassword')}
                autoComplete="new-password"
              />
              {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
            </div>
          )}

          <button
            className="btn btn-primary"
            type="submit"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
          >
            {loading
              ? <span className="btn-spinner">⏳ Please wait…</span>
              : tab === 'signup'
                ? 'Create Account →'
                : 'Sign In →'}
          </button>
        </form>

        {tab === 'signin' && (
          <p style={{ textAlign: 'right', marginTop: 8 }}>
            <button
              type="button"
              className="link-btn"
              style={{ fontSize: '0.78rem' }}
              onClick={async () => {
                if (!form.email) { toast.error('Enter your email first.'); return }
                const { error } = await resetPassword(form.email)
                if (error) {
                  toast.error(error.message)
                } else {
                  toast.success(`Reset link sent to ${form.email}`, { duration: 5000 })
                }
              }}
            >
              Forgot password?
            </button>
          </p>
        )}

        <p className="modal-footer-note">
          {tab === 'signup'
            ? <>Already have an account?{' '}
              <button type="button" className="link-btn" onClick={() => switchTab('signin')}>Sign in</button>
            </>
            : <>Don't have an account?{' '}
              <button type="button" className="link-btn" onClick={() => switchTab('signup')}>Create one free</button>
            </>
          }
        </p>
      </div>
    </div>
  )
}
