import React from 'react'
import { useCart } from '../context/CartContext'
import { useNavigate } from 'react-router-dom'

export default function CartDrawer() {
  const { items, removeFromCart, updateQty, clearCart, total, open, setOpen } = useCart()
  const navigate = useNavigate()

  const checkout = () => {
    const payload = items.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty }))
    setOpen(false)
    navigate('/checkout', { state: { items: payload } })
  }

  if (!open) return null
  return (
    <div className="drawer-backdrop" onClick={() => setOpen(false)}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h3>Your Cart</h3>
          <button className="btn btn-ghost btn-small" onClick={() => setOpen(false)}>Close</button>
        </div>
        {items.length === 0 ? (
          <div className="text-muted">Your cart is empty</div>
        ) : (
          <>
            <div className="cart-list">
              {items.map((i) => (
                <div key={i.id} className="cart-item">
                  <img src={i.image || `https://picsum.photos/seed/${i.id}/80/60`} alt={i.name} />
                  <div className="cart-info">
                    <div className="cart-title">{i.name}</div>
                    <div className="text-muted">₹{i.price.toFixed(2)}</div>
                  </div>
                  <input
                    type="number"
                    min="1"
                    value={i.qty}
                    onChange={(e) => updateQty(i.id, parseInt(e.target.value || '1'))}
                    className="cart-qty"
                  />
                  <button className="btn btn-danger btn-small" onClick={() => removeFromCart(i.id)}>Remove</button>
                </div>
              ))}
            </div>
            <div className="drawer-footer">
              <div className="cart-total">Total: ₹{total.toFixed(2)}</div>
              <div className="cart-actions">
                <button className="btn btn-ghost" onClick={clearCart}>Clear Cart</button>
                <button className="btn btn-primary" onClick={checkout}>Checkout</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
