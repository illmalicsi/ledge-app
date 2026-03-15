import { useState } from 'react'
import { FiTrendingUp } from 'react-icons/fi'
import Beams from './Beams.jsx'

export default function AuthLanding({
  onLogin,
  onSignup,
  onPasswordReset,
  authBusy,
  authStatus,
}) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')

  const isSignup = mode === 'signup'
  const passwordMismatch = isSignup && confirm.length > 0 && password !== confirm

  const handleSubmit = (e) => {
    e.preventDefault()
    if (isSignup) {
      if (password !== confirm) return
      onSignup(email, password, { firstName, lastName })
    } else {
      onLogin(email, password)
    }
  }

  const switchMode = (next) => {
    setMode(next)
    setPassword('')
    setConfirm('')
    if (next === 'login') {
      setFirstName('')
      setLastName('')
    }
  }

  return (
    <div className="auth-landing">
      <div className="auth-landing-beams">
        <Beams
          beamWidth={3}
          beamHeight={30}
          beamNumber={20}
          lightColor="#ffffff"
          speed={2}
          noiseIntensity={1.75}
          scale={0.2}
          rotation={30}
        />
      </div>

      <div className="auth-landing-center">
        <div className="auth-landing-card">

          {/* Logo */}
          <div className="auth-landing-logo">
            <div className="auth-landing-logo-icon">
              <FiTrendingUp size={20} />
            </div>
            <span className="auth-landing-logo-name">Ledge</span>
          </div>

          <h1 className="auth-landing-title">
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="auth-landing-copy">
            {isSignup
              ? 'Start tracking your finances in one place.'
              : 'Sign in to continue to your dashboard.'}
          </p>

          <form className="auth-landing-form" onSubmit={handleSubmit}>
            {isSignup && (
              <div className="auth-landing-name-grid">
                <div className="auth-landing-field">
                  <label className="auth-landing-label" htmlFor="al-first-name">First name</label>
                  <input
                    id="al-first-name"
                    type="text"
                    className="auth-landing-input"
                    placeholder="Alex"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    autoComplete="given-name"
                  />
                </div>

                <div className="auth-landing-field">
                  <label className="auth-landing-label" htmlFor="al-last-name">Last name</label>
                  <input
                    id="al-last-name"
                    type="text"
                    className="auth-landing-input"
                    placeholder="Johnson"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    autoComplete="family-name"
                  />
                </div>
              </div>
            )}

            <div className="auth-landing-field">
              <label className="auth-landing-label" htmlFor="al-email">Email</label>
              <input
                id="al-email"
                type="email"
                className="auth-landing-input"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="auth-landing-field">
              <label className="auth-landing-label" htmlFor="al-password">Password</label>
              <input
                id="al-password"
                type="password"
                className="auth-landing-input"
                placeholder={isSignup ? 'Choose a password' : 'Your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete={isSignup ? 'new-password' : 'current-password'}
              />
            </div>

            {isSignup && (
              <div className="auth-landing-field">
                <label className="auth-landing-label" htmlFor="al-confirm">Confirm password</label>
                <input
                  id="al-confirm"
                  type="password"
                  className={`auth-landing-input${passwordMismatch ? ' auth-landing-input-error' : ''}`}
                  placeholder="Repeat your password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  autoComplete="new-password"
                />
                {passwordMismatch && (
                  <p className="auth-landing-error">Passwords do not match.</p>
                )}
              </div>
            )}

            <button
              type="submit"
              className="auth-landing-btn"
              disabled={authBusy || passwordMismatch}
            >
              {authBusy ? 'Please wait...' : isSignup ? 'Create account' : 'Log in'}
            </button>
          </form>

          <div className="auth-mode-toggle">
            {isSignup ? (
              <>
                Already have an account?{' '}
                <button type="button" onClick={() => switchMode('login')}>Log in</button>
              </>
            ) : (
              <>
                Don&apos;t have an account?{' '}
                <button type="button" onClick={() => switchMode('signup')}>Sign up</button>
              </>
            )}
          </div>

          {!isSignup && (
            <div className="auth-landing-help-actions">
              <button type="button" onClick={() => onPasswordReset(email)} disabled={authBusy}>
                Forgot password
              </button>
            </div>
          )}

          {authStatus && (
            <p className={`auth-landing-status${authStatus.toLowerCase().includes('incorrect') || authStatus.toLowerCase().includes('error') || authStatus.toLowerCase().includes('invalid') ? ' auth-landing-status-error' : ''}`}>
              {authStatus}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
