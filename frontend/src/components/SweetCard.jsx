import React, { useState } from 'react'
import { useCart } from '../context/CartContext'
import { useNavigate } from 'react-router-dom'

export default function SweetCard({ sweet, onPurchase, onEdit, onDelete, onRestock, admin = false }) {
  const [amount, setAmount] = useState(1)
  const inStock = sweet.quantity > 0
  const maxBuy = Math.max(0, sweet.quantity)
  const { addToCart } = useCart()
  const navigate = useNavigate()

  return (
    <div className="card">
      <img
        src={sweet.image || `https://picsum.photos/seed/${sweet.id}/400/300?blur=2`}
        alt={sweet.name}
        className="card-image"
      />
      <div className="card-content">
        <h4 className="card-title">{sweet.name}</h4>
        <div className="card-meta">
          <span className="card-category">{sweet.category}</span>
          <span className="text-muted">ID: {sweet.id.slice(0, 8)}</span>
        </div>
        
        <div className="card-price">₹{sweet.price.toFixed(2)}</div>
        
        <div className={`card-quantity ${sweet.quantity <= 5 ? 'low' : ''}`}>
          {inStock ? (
            <>
              <strong>{sweet.quantity}</strong> in stock
            </>
          ) : (
            <strong>Out of Stock</strong>
          )}
        </div>

        <div className="card-actions">
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="number"
              min="1"
              max={maxBuy}
              value={amount}
              onChange={(e) => setAmount(Math.max(1, Math.min(maxBuy, parseInt(e.target.value || '1'))))}
              style={{ width: '80px' }}
            />
            <button
              className="btn btn-primary btn-sm btn-narrow"
              onClick={() => navigate('/checkout', { state: { items: [{ id: sweet.id, name: sweet.name, price: sweet.price, qty: amount }] } })}
              disabled={!inStock || amount < 1}
            >
              Buy Now
            </button>
            <button
              className="btn btn-ghost btn-sm btn-narrow"
              onClick={() => addToCart(sweet, amount)}
              disabled={!inStock || amount < 1}
            >
              Add to Cart
            </button>
          </div>
          {admin && (
            <>
              <button
                className="btn btn-ghost btn-small"
                onClick={() => onEdit(sweet)}
              >
                Edit
              </button>
              <button
                className="btn btn-danger btn-small"
                onClick={() => onDelete(sweet)}
              >
                Delete
              </button>
              <button
                className="btn btn-ghost btn-small"
                onClick={() => onRestock(sweet)}
              >
                Restock
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
