import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import client from '../api/client'

export default function ForgotPassword() {
  const [identifier, setIdentifier] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [step, setStep] = useState(1)
  const [demoCode, setDemoCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  async function requestCode(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { data } = await client.post('/auth/forgot-password', { identifier })
      setDemoCode(data.demoCode || '')
      setStep(2)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function resetPassword(e) {
    e.preventDefault()
    setError('')
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    try {
      await client.post('/auth/reset-password', { identifier, code, newPassword })
      navigate('/login?reset=1', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-shell">
      <h2 style={{ marginBottom: 6 }}>Reset password</h2>
      {step === 1 ? (
        <form onSubmit={requestCode}>
          <p className="muted" style={{ marginBottom: 20, fontSize: 14 }}>Enter the email or phone number connected to your account.</p>
          <div className="field"><label>Email or phone number</label><input required value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="you@example.com or 9876543210" /></div>
          {error && <p className="error-text">{error}</p>}
          <button className="btn btn-block" disabled={busy}>{busy ? 'Generating code…' : 'Send verification code'}</button>
        </form>
      ) : (
        <form onSubmit={resetPassword}>
          <p className="muted" style={{ marginBottom: 14, fontSize: 14 }}>Enter the six-digit verification code and choose a new password.</p>
          {demoCode && <div className="demo-code"><span>Local demo verification code</span><strong>{demoCode}</strong><small>A real deployment would send this through email or SMS.</small></div>}
          <div className="field"><label>Verification code</label><input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="6-digit code" /></div>
          <div className="field"><label>New password</label><input type={showPassword ? 'text' : 'password'} required minLength={8} maxLength={72} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /></div>
          <div className="field"><label>Confirm new password</label><input type={showPassword ? 'text' : 'password'} required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            <label className="password-toggle"><input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} /> Show passwords</label></div>
          {error && <p className="error-text">{error}</p>}
          <button className="btn btn-block" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
          <button type="button" className="btn btn-secondary btn-block" style={{ marginTop: 10 }} onClick={() => setStep(1)}>Use another email or phone</button>
        </form>
      )}
      <p style={{ marginTop: 18, textAlign: 'center', fontSize: 13.5 }}><Link to="/login" style={{ color: 'var(--violet-dark)', fontWeight: 600 }}>Back to login</Link></p>
    </div>
  )
}
