import React, { useState } from 'react'
import { register } from '../api'
import { useNavigate, Link } from 'react-router-dom'

export default function Register() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [adminSecret, setAdminSecret] = useState('')
  const [mode, setMode] = useState('user')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      if (mode === 'admin' && !adminSecret.trim()) {
        throw new Error('Admin Secret is required for admin registration')
      }
      await register(username, email, password, mode === 'admin' ? adminSecret : undefined)
      // On successful registration, redirect to login
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <div className="container" style={{ maxWidth: '500px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1>🍰 DESSERT DELICIOUS</h1>
          <p className="text-muted">{mode === 'admin' ? 'Create your admin account' : 'Create your customer account'}</p>
        </div>

        <div className="segmented" style={{ marginBottom: '16px' }}>
          <button
            type="button"
            className={`seg ${mode === 'user' ? 'active' : ''}`}
            onClick={() => setMode('user')}
          >
            User Account
          </button>
          <button
            type="button"
            className={`seg ${mode === 'admin' ? 'active' : ''}`}
            onClick={() => setMode('admin')}
          >
            Admin Account
          </button>
        </div>

        {/* {mode === 'admin' ? (
          <div className="alert alert-info">
            Admin accounts require a valid Admin Secret. Admins can access the Admin Panel to add, edit, delete, and restock sweets.
          </div>
        ) : (
          <div className="alert alert-info">
            Customer accounts can browse and purchase sweets. To manage inventory, register as an admin.
          </div>
        )} */}

        {error && <div className="alert alert-error">{error}</div>}

        <form className="form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              placeholder="John Doe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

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
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {mode === 'admin' && (
            <div className="form-group">
              <label className="form-label">Admin Secret</label>
              <input
                type="text"
                placeholder="Enter admin secret to create admin account"
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
                required
              />
            </div>
          )}

          <div className="login-actions">
            <button
              type="submit"
              className="btn btn-primary btn-submit"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                whiteSpace: 'nowrap',
                minWidth: mode === 'admin' ? 170 : 140,
                padding: mode === 'admin' ? '8px 14px' : '8px 12px',
                borderRadius: mode === 'admin' ? 24 : 20
              }}
              disabled={loading}
            >
              {loading
                ? 'Creating account...'
                : (mode === 'admin' ? 'Create Admin Account' : 'Create Account')}
            </button>
          </div>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <p className="text-muted">
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
