// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

const AuthContext = createContext(null)

const LOCAL_USERS_KEY = 'nextstep_local_users'
const LOCAL_SESSION_KEY = 'nextstep_local_session'

const isNetworkError = (err) => {
  if (!err) return false
  const msg = (err.message || String(err)).toLowerCase()
  return (
    err.name === 'AuthRetryableFetchError' ||
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('fetch')
  )
}

const getLocalUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '{}')
  } catch {
    return {}
  }
}

const getLocalSession = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_SESSION_KEY) || 'null')
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Restore session on mount (also handles email-confirmation redirect)
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? getLocalSession())
      setLoading(false)
    }).catch(() => {
      setUser(getLocalSession())
      setLoading(false)
    })

    // Real-time auth state changes (login, logout, token refresh, email confirm)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? getLocalSession())
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  // ── Sign Up ──────────────────────────────────────
  const signUp = async ({ email, password, fullName, college, course, semester }) => {
    const cleanEmail = email.trim().toLowerCase()
    const metadata = {
      full_name:  fullName.trim(),
      college:    college.trim(),
      course:     course.trim(),
      semester:   semester.trim(),
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: metadata,
          // Redirect here after email confirmation
          emailRedirectTo: window.location.origin,
        },
      })
      if (!isNetworkError(error)) {
        return { data, error }
      }
    } catch (err) {
      if (!isNetworkError(err)) {
        return { data: null, error: err }
      }
    }

    // Local fallback when Supabase host is unreachable
    const users = getLocalUsers()
    if (users[cleanEmail]) {
      return { data: null, error: { message: 'An account with this email already exists.' } }
    }
    const localUser = {
      id: `local-${Date.now()}`,
      email: cleanEmail,
      user_metadata: metadata,
      created_at: new Date().toISOString(),
    }
    users[cleanEmail] = { ...localUser, password }
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users))
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(localUser))
    setUser(localUser)
    return { data: { user: localUser, session: { user: localUser } }, error: null }
  }

  // ── Sign In ──────────────────────────────────────
  const signIn = async ({ email, password }) => {
    const cleanEmail = email.trim().toLowerCase()

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      })
      if (!isNetworkError(error)) {
        return { data, error }
      }
    } catch (err) {
      if (!isNetworkError(err)) {
        return { data: null, error: err }
      }
    }

    // Local fallback when Supabase host is unreachable
    const users = getLocalUsers()
    const record = users[cleanEmail]
    if (!record || record.password !== password) {
      return { data: null, error: { message: 'Invalid login credentials' } }
    }
    const { password: _pw, ...localUser } = record
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(localUser))
    setUser(localUser)
    return { data: { user: localUser, session: { user: localUser } }, error: null }
  }

  // ── Sign Out ─────────────────────────────────────
  const signOut = async () => {
    localStorage.removeItem(LOCAL_SESSION_KEY)
    setUser(null)
    try {
      await supabase.auth.signOut()
    } catch {
      // Ignore network errors when signing out locally
    }
  }

  // ── Reset Password ───────────────────────────────
  const resetPassword = async (email) => {
    const cleanEmail = email.trim().toLowerCase()
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        cleanEmail,
        { redirectTo: `${window.location.origin}?reset=true` }
      )
      if (!isNetworkError(error)) {
        return { error }
      }
    } catch (err) {
      if (!isNetworkError(err)) {
        return { error: err }
      }
    }

    const users = getLocalUsers()
    if (!users[cleanEmail]) {
      return { error: { message: 'No local account found for this email.' } }
    }
    return { error: null }
  }

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, resetPassword }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
