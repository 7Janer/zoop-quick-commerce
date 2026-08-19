import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/'
  const passwordReset = params.get('reset') === '1'

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const account = await login(identifier, password)
      const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/'
      if (account.role === 'ADMIN') {
        navigate(safeNext.startsWith('/admin') ? safeNext : '/admin', { replace: true })
      } else {
        navigate(safeNext.startsWith('/admin') ? '/' : safeNext, { replace: true })
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-shell">
      <h2 style={{ marginBottom: 6 }}>Welcome back</h2>
      <p className="muted" style={{ marginBottom: 24, fontSize: 14 }}>Log in to keep ordering in minutes.</p>

      <form onSubmit={onSubmit}>
        <div className="field">
          <label>Email or phone number</label>
          <input required value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="you@example.com or 9876543210" />
        </div>
        <div className="field">
          <label>Password</label>
          <input type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          <label className="password-toggle"><input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} /> Show password</label>
        </div>

        {passwordReset && <p className="success-text">Password updated. You can log in now.</p>}
        {error && <p className="error-text">{error}</p>}

        <button className="btn btn-block" disabled={busy} style={{ marginTop: 8 }}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p style={{ marginTop: 14, fontSize: 13.5, textAlign: 'center' }}>
        <Link to="/forgot-password" style={{ color: 'var(--violet-dark)', fontWeight: 600 }}>Forgot password?</Link>
      </p>

      <p style={{ marginTop: 18, fontSize: 13.5, textAlign: 'center' }} className="muted">
        New to Zoop? <Link to="/register" style={{ color: 'var(--violet-dark)', fontWeight: 600 }}>Create an account</Link>
      </p>
    </div>
  )
}
