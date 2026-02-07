import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login } from '../api'
import { saveToken, saveRole, parseJwt } from '../utils/auth'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState('user')
  const [error, setError] = useState(null)
  const [info, setInfo] = useState(null)
  const [showReset, setShowReset] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setLoading(true)

    try {
      const data = await login(email, password)
      const token = data.access_token

      if (!token) {
        throw new Error('No token received from server')
      }

      saveToken(token)

      // Extract role from JWT or default to user
      const decoded = parseJwt(token)
      const role = decoded?.is_admin ? 'admin' : 'user'
      saveRole(role)

      navigate('/')
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async (e) => {
    e.preventDefault()
    setError(null)
    setInfo(null)
    try {
      const { forgotPassword } = await import('../api')
      await forgotPassword(resetEmail)
      setInfo('Password reset link sent to your email')
      setShowReset(false)
      setResetEmail('')
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to send reset link')
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <div className="container" style={{ maxWidth: '500px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1>🍰 DESSERT DELICIOUS</h1>
          <p className="text-muted">{mode === 'admin' ? 'Sign in to your admin account' : 'Sign in to your account'}</p>
        </div>

        <div className="segmented" style={{ marginBottom: '16px' }}>
          <button
            type="button"
            className={`seg ${mode === 'user' ? 'active' : ''}`}
            onClick={() => setMode('user')}
          >
            User Login
          </button>
          <button
            type="button"
            className={`seg ${mode === 'admin' ? 'active' : ''}`}
            onClick={() => setMode('admin')}
          >
            Admin Login
          </button>
        </div>

        {/* {mode === 'admin' ? (
          <div className="alert alert-info">
            Admin login uses the same email and password. Admin access is granted if your account was created with a valid Admin Secret.
          </div>
        ) : (
          <div className="alert alert-info">
            Sign in with your email and password. To manage inventory, register as an admin.
          </div>
        )} */}

        {error && <div className="alert alert-error">{error}</div>}
        {info && <div className="alert alert-success">{info}</div>}

        <form className="form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="text-right m-t-8">
  <a
    href="#"
    onClick={(e) => { e.preventDefault(); setShowReset(true) }}
    style={{
      fontSize: '12px',
      fontWeight: 600,
      color: 'var(--primary)',
      textDecoration: 'underline',
      padding: '2px 6px',
      lineHeight: '20px',
      marginTop: '-6px'
    }}
  >
    Forgot password?
  </a>
</div>

          <div className="login-actions">
  <button
    type="submit"
    className="btn btn-primary btn-submit"
    style={{
      minWidth: mode === 'admin' ? 150 : 130,
      padding: mode === 'admin' ? '8px 14px' : '8px 12px',
      borderRadius: mode === 'admin' ? 24 : 20
    }}
    disabled={loading}
  >
    {loading ? 'Signing in...' : (mode === 'admin' ? 'Sign In as Admin' : 'Sign In')}
  </button>
</div>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <p className="text-muted">
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: '600' }}>
              Create one
            </Link>
          </p>
        </div>
      </div>

      {showReset && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Reset Password</h3>
              <button className="btn btn-ghost btn-small" onClick={() => setShowReset(false)}>Close</button>
            </div>
            <form className="form" onSubmit={handleReset}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">Send Reset Link</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
