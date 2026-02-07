import React, { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import { useCart } from '../context/CartContext'
import { checkoutOrder } from '../api'

export default function Checkout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { items: cartItems, clearCart } = useCart()
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const items = useMemo(() => {
    const stateItems = (location.state && location.state.items) || []
    return stateItems.length > 0 ? stateItems : cartItems.map(i => ({
      id: i.id,
      name: i.name,
      price: i.price,
      qty: i.qty
    }))
  }, [location.state, cartItems])

  const total = useMemo(() => items.reduce((acc, it) => acc + it.price * it.qty, 0), [items])

  const placeOrder = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)
    try {
      if (items.length === 0) throw new Error('No items to checkout')
      const order = await checkoutOrder(items, paymentMethod, address || undefined)
      setSuccess('Order placed successfully')
      clearCart()
      setTimeout(() => navigate('/'), 800)
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Checkout failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Header />
      <div className="container">
        <div style={{ marginTop: '24px', marginBottom: '16px' }}>
          <h1>Checkout</h1>
          <p className="text-muted">Review your order and payment details</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          <div
            style={{
              background: 'white',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              padding: '16px'
            }}
          >
            <h3 style={{ marginTop: 0 }}>Order Items</h3>
            {items.length === 0 ? (
              <div className="text-muted">No items to checkout</div>
            ) : (
              <div>
                {items.map((it) => (
                  <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <strong>{it.name}</strong>
                      <div className="text-muted">Qty: {it.qty}</div>
                    </div>
                    <div><strong>₹{(it.price * it.qty).toFixed(2)}</strong></div>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px' }}>
                  <div><strong>Total</strong></div>
                  <div><strong>₹{total.toFixed(2)}</strong></div>
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={placeOrder}
            className="form"
            style={{
              background: 'white',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              padding: '16px',
              height: 'fit-content'
            }}
          >
            <h3 style={{ marginTop: 0 }}>Payment Details</h3>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="cod">Cash on Delivery</option>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Delivery Address</label>
              <textarea
                placeholder="Flat/House no, Street, City, Pincode"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
              />
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="submit" className="btn btn-primary" disabled={loading || items.length === 0}>
                {loading ? 'Placing...' : 'Place Order'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => navigate('/')}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
