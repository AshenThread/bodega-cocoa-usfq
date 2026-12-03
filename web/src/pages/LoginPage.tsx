import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { user, loading, signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!loading && user) return <Navigate to="/" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setBusy(true)
    const result =
      mode === 'login'
        ? await signIn(email, password)
        : await signUp(email, password, fullName)
    setBusy(false)
    if (result) {
      if (result.startsWith('Revisa tu correo')) {
        setInfo(result)
      } else {
        setError(result)
      }
      return
    }
    navigate('/')
  }

  return (
    <section className="auth-panel">
      <h1>{mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</h1>
      <p className="auth-panel__lead">
        Solo correos institucionales: estudiantes <strong>@estud.usfq.edu.ec</strong> y
        personal <strong>@usfq.edu.ec</strong>. Solo el personal puede ser
        administrador, y solo si la bodega lo promueve desde Admin → Usuarios.
      </p>

      <form className="form-stack" onSubmit={onSubmit}>
        {mode === 'signup' && (
          <label className="field">
            <span>Nombre</span>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              required
            />
          </label>
        )}
        <label className="field">
          <span>Correo USFQ</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nombre@estud.usfq.edu.ec o nombre@usfq.edu.ec"
            autoComplete="email"
            required
          />
        </label>
        <label className="field">
          <span>Contraseña</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            minLength={8}
            required
          />
        </label>

        {error && <p className="form-msg form-msg--error">{error}</p>}
        {info && <p className="form-msg form-msg--info">{info}</p>}

        <button className="btn btn--primary btn--block" type="submit" disabled={busy}>
          {busy
            ? 'Validando…'
            : mode === 'login'
              ? 'Iniciar sesión'
              : 'Crear cuenta USFQ'}
        </button>
      </form>

      <button
        type="button"
        className="linkish"
        onClick={() => {
          setMode(mode === 'login' ? 'signup' : 'login')
          setError(null)
          setInfo(null)
        }}
      >
        {mode === 'login'
          ? '¿No tienes cuenta? Regístrate'
          : '¿Ya tienes cuenta? Inicia sesión'}
      </button>
    </section>
  )
}
