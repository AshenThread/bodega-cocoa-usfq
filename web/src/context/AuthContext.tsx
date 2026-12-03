import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Profile } from '../types/orders'

type AuthContextValue = {
  session: Session | null
  user: User | null
  profile: Profile | null
  loading: boolean
  isAdmin: boolean
  signIn: (email: string, password: string) => Promise<string | null>
  signUp: (email: string, password: string, fullName: string) => Promise<string | null>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const STAFF_DOMAIN = '@usfq.edu.ec'
const STUDENT_DOMAIN = '@estud.usfq.edu.ec'

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function isStudentEmail(email: string): boolean {
  return normalizeEmail(email).endsWith(STUDENT_DOMAIN)
}

function isStaffEmail(email: string): boolean {
  return normalizeEmail(email).endsWith(STAFF_DOMAIN)
}

function isInstitutionalEmail(email: string): boolean {
  return isStudentEmail(email) || isStaffEmail(email)
}

function validateInstitutionalEmail(email: string): string | null {
  if (!isInstitutionalEmail(email)) {
    return `Usa un correo ${STUDENT_DOMAIN} (estudiantes) o ${STAFF_DOMAIN} (personal)`
  }
  return null
}

/** Traduce mensajes habituales de Auth (Supabase los devuelve en inglés). */
function translateAuthError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos'
  }
  if (lower.includes('email not confirmed')) {
    return 'Confirma tu correo antes de iniciar sesión'
  }
  if (lower.includes('user already registered')) {
    return 'Este correo ya está registrado'
  }
  if (lower.includes('password should be at least')) {
    return 'La contraseña debe tener al menos 8 caracteres'
  }
  if (lower.includes('signup is disabled')) {
    return 'El registro está deshabilitado'
  }
  if (lower.includes('email rate limit') || lower.includes('over_email_send_rate_limit')) {
    return 'Demasiados intentos. Espera un momento e inténtalo de nuevo'
  }
  if (lower.includes('network') || lower.includes('failed to fetch')) {
    return 'No se pudo conectar. Revisa tu conexión e inténtalo de nuevo'
  }
  return message
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  async function loadProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, blocked_until, block_reason')
      .eq('id', userId)
      .maybeSingle()

    if (error) {
      console.error(error)
      setProfile(null)
      return
    }
    setProfile((data as Profile | null) ?? null)
  }

  async function refreshProfile() {
    if (!session?.user?.id) {
      setProfile(null)
      return
    }
    await loadProfile(session.user.id)
  }

  useEffect(() => {
    let cancelled = false

    async function init() {
      const { data } = await supabase.auth.getSession()
      if (cancelled) return
      setSession(data.session)
      if (data.session?.user) {
        await loadProfile(data.session.user.id)
      }
      if (!cancelled) setLoading(false)
    }

    void init()

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      if (next?.user) {
        void loadProfile(next.user.id)
      } else {
        setProfile(null)
      }
    })

    return () => {
      cancelled = true
      sub.subscription.unsubscribe()
    }
  }, [])

  async function signIn(email: string, password: string) {
    const domainError = validateInstitutionalEmail(email)
    if (domainError) return domainError

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })
    if (error) return translateAuthError(error.message)
    const userId = data.user?.id
    if (!userId) return null
    const { data: row } = await supabase
      .from('profiles')
      .select('blocked_until, block_reason')
      .eq('id', userId)
      .maybeSingle()
    if (row?.blocked_until && new Date(row.blocked_until).getTime() > Date.now()) {
      await supabase.auth.signOut()
      const until = new Date(row.blocked_until).toLocaleString('es-EC', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
      const why = row.block_reason?.trim()
      return why ? `Cuenta bloqueada hasta ${until}. ${why}` : `Cuenta bloqueada hasta ${until}.`
    }
    return null
  }

  async function signUp(email: string, password: string, fullName: string) {
    const domainError = validateInstitutionalEmail(email)
    if (domainError) return domainError
    if (password.length < 8) return 'La contraseña debe tener al menos 8 caracteres'
    if (!fullName.trim()) return 'Indica tu nombre'

    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: { full_name: fullName.trim() },
      },
    })
    if (error) return translateAuthError(error.message)
    if (!data.session) {
      return 'Revisa tu correo para confirmar la cuenta, o inicia sesión si ya está activa.'
    }
    return null
  }

  async function signOut() {
    await supabase.auth.signOut()
    setProfile(null)
  }

  const value: AuthContextValue = {
    session,
    user: session?.user ?? null,
    profile,
    loading,
    isAdmin: profile?.role === 'admin',
    signIn,
    signUp,
    signOut,
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
