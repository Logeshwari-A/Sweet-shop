import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { clearAuth, getRole } from '../utils/auth'
import { useCart } from '../context/CartContext'

export default function Header() {
  const navigate = useNavigate()
  const role = getRole()
  const { count, setOpen } = useCart()

  const handleLogout = () => {
    clearAuth()
    navigate('/login')
  }

  return (
    <header className="header">
      <div className="container">
        <Link to="/" className="header-brand">
          <span className="header-logo" aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 40 40">
              <defs>
                <linearGradient id="badgeRing" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" />
                  <stop offset="100%" stopColor="var(--accent-dark)" />
                </linearGradient>
                <linearGradient id="badgeBg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="var(--primary-dark)" />
                  <stop offset="100%" stopColor="var(--primary)" />
                </linearGradient>
              </defs>
              <circle cx="20" cy="20" r="18" fill="url(#badgeRing)"/>
              <circle cx="20" cy="20" r="14.5" fill="url(#badgeBg)"/>
              <rect x="12" y="23" width="16" height="6" rx="3" fill="var(--bg-light)"/>
              <rect x="13" y="18" width="14" height="5" rx="2.5" fill="var(--accent-light)"/>
              <rect x="14.5" y="14" width="11" height="4" rx="2" fill="var(--bg-light)"/>
              <circle cx="20" cy="12.5" r="2.2" fill="var(--accent)"/>
              <rect x="19.4" y="10.2" width="1.2" height="2.8" rx="0.6" fill="var(--accent-light)"/>
              <circle cx="10.5" cy="12" r="1.1" fill="var(--accent-light)"/>
              <circle cx="29.5" cy="11.5" r="1" fill="var(--accent-light)"/>
            </svg>
          </span>
          <h1>DESSERT DELICIOUS</h1>
          <span className="header-brand-sub">Premium Confectionery</span>
        </Link>
        <nav className="header-nav">
          <Link to="/">Home</Link>
          {role === 'admin' && <Link to="/admin">Admin</Link>}
          <button className="btn btn-ghost btn-small btn-narrow" onClick={() => setOpen(true)}>
            Cart <span className="badge">{count}</span>
          </button>
          <button className="btn btn-ghost btn-small btn-narrow" onClick={handleLogout}>
            Logout
          </button>
        </nav>
      </div>
    </header>
  )
}
