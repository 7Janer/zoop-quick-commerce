import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [confirmEmail, setConfirmEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [channel, setChannel] = useState('EMAIL')
  const [verificationId, setVerificationId] = useState(null)
  const [verificationCode, setVerificationCode] = useState('')
  const [demoCode, setDemoCode] = useState('')
  const [verificationMessage, setVerificationMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const { startRegistration, verifyRegistration } = useAuth()
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    if (email.trim().toLowerCase() !== confirmEmail.trim().toLowerCase()) {
      setError('Email addresses do not match.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    try {
      const result = await startRegistration(name, email, password, phone, channel)
      setVerificationId(result.verificationId)
      setDemoCode(result.demoCode || '')
      setVerificationMessage(result.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function verify(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await verifyRegistration(verificationId, verificationCode)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (verificationId) {
    return (
      <div className="auth-shell">
        <h2 style={{ marginBottom: 6 }}>Verify your account</h2>
        <p className="muted" style={{ marginBottom: 16, fontSize: 14 }}>{verificationMessage}</p>
        {demoCode && <div className="demo-code"><span>Local demo verification code</span><strong>{demoCode}</strong><small>Configure SMTP for real email delivery. SMS uses demo mode in this build.</small></div>}
        <form onSubmit={verify}>
          <div className="field"><label>Six-digit OTP</label><input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6}
            value={verificationCode} onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))} placeholder="Enter OTP" /></div>
          {error && <p className="error-text">{error}</p>}
          <button className="btn btn-block" disabled={busy}>{busy ? 'Verifying…' : 'Verify and create account'}</button>
          <button type="button" className="btn btn-secondary btn-block" style={{ marginTop: 10 }} onClick={() => { setVerificationId(null); setVerificationCode(''); setDemoCode('') }}>Edit account details</button>
        </form>
      </div>
    )
  }

  return (
    <div className="auth-shell">
      <h2 style={{ marginBottom: 6 }}>Create your account</h2>
      <p className="muted" style={{ marginBottom: 24, fontSize: 14 }}>Groceries, delivered in minutes.</p>

      <form onSubmit={onSubmit}>
        <div className="field">
          <label>Full name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" required pattern="^[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}$"
            value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <div className="field">
          <label>Confirm email</label>
          <input type="email" required value={confirmEmail} onChange={(e) => setConfirmEmail(e.target.value)} placeholder="Re-enter your email" />
        </div>
        <div className="field">
          <label>Phone</label>
          <input required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10}
            value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} placeholder="9876543210" />
        </div>
        <div className="field">
          <label>Password</label>
          <input type={showPassword ? 'text' : 'password'} required minLength={8} maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
        </div>
        <div className="field">
          <label>Confirm password</label>
          <input type={showPassword ? 'text' : 'password'} required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter your password" />
          <label className="password-toggle"><input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} /> Show passwords</label>
        </div>
        <div className="field">
          <label>Receive verification OTP through</label>
          <div className="verification-options">
            <label><input type="radio" name="channel" value="EMAIL" checked={channel === 'EMAIL'} onChange={(e) => setChannel(e.target.value)} /> Email</label>
            <label><input type="radio" name="channel" value="PHONE" checked={channel === 'PHONE'} onChange={(e) => setChannel(e.target.value)} /> Phone number</label>
          </div>
        </div>

        {error && <p className="error-text">{error}</p>}

        <button className="btn btn-block" disabled={busy} style={{ marginTop: 8 }}>
          {busy ? 'Generating OTP…' : 'Continue to OTP verification'}
        </button>
      </form>

      <p style={{ marginTop: 18, fontSize: 13.5, textAlign: 'center' }} className="muted">
        Already have an account? <Link to="/login" style={{ color: 'var(--violet-dark)', fontWeight: 600 }}>Log in</Link>
      </p>
    </div>
  )
}
