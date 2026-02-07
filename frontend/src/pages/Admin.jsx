import React, { useEffect, useState } from 'react'
import Header from '../components/Header'
import { fetchSweets, addSweet, updateSweet, deleteSweet, restockSweet } from '../api'

export default function Admin() {
  const [sweets, setSweets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [form, setForm] = useState({
    name: '',
    category: '',
    price: '',
    quantity: '',
    image: ''
  })
  const [editing, setEditing] = useState(null)

  const loadSweets = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchSweets()
      setSweets(data || [])
    } catch (err) {
      setError('Failed to load sweets')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSweets()
  }, [])

  const resetForm = () => {
    setForm({ name: '', category: '', price: '', quantity: '', image: '' })
    setEditing(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    try {
      const payload = {
        name: form.name,
        category: form.category,
        price: parseFloat(form.price),
        quantity: parseInt(form.quantity),
        image: form.image || undefined
      }

      if (editing) {
        await updateSweet(editing.id, payload)
        setSuccess('Sweet updated successfully')
      } else {
        await addSweet(payload)
        setSuccess('Sweet added successfully')
      }

      resetForm()
      loadSweets()
    } catch (err) {
      setError(err.response?.data?.detail || err.message)
    }
  }

  const handleEdit = (sweet) => {
    setEditing(sweet)
    setForm({
      name: sweet.name,
      category: sweet.category,
      price: sweet.price.toString(),
      quantity: sweet.quantity.toString(),
      image: sweet.image || ''
    })
  }

  const handleDelete = async (sweet) => {
    if (!confirm(`Delete "${sweet.name}"? This cannot be undone.`)) return

    try {
      await deleteSweet(sweet.id)
      setSuccess('Sweet deleted successfully')
      loadSweets()
    } catch (err) {
      setError('Failed to delete sweet')
    }
  }

  const handleRestock = async (sweet) => {
    const qty = prompt(`Add how many "${sweet.name}" to stock?`, '10')
    if (!qty || isNaN(qty)) return

    try {
      await restockSweet(sweet.id, parseInt(qty))
      setSuccess('Restocked successfully')
      loadSweets()
    } catch (err) {
      setError('Failed to restock')
    }
  }

  return (
    <>
      <Header />
      <div className="container">
        <div style={{ marginTop: '32px', marginBottom: '24px' }}>
          <h1>Admin Panel</h1>
          <p className="text-muted">Manage your sweet inventory</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div
          style={{
            background: 'white',
            padding: '24px',
            borderRadius: '12px',
            marginBottom: '32px',
            border: '1px solid var(--border)'
          }}
        >
          <h3 style={{ marginTop: 0 }}>{editing ? 'Edit Sweet' : 'Add New Sweet'}</h3>
          <form className="form" onSubmit={handleSubmit} style={{ maxWidth: '500px' }}>
            <div className="form-group">
              <label className="form-label">Sweet Name</label>
              <input
                type="text"
                placeholder="e.g., Gulab Jamun"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <input
                type="text"
                placeholder="e.g., Indian Sweets"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '16px' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="250.00"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Quantity</label>
                <input
                  type="number"
                  placeholder="50"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Image URL (Optional)</label>
              <input
                type="text"
                placeholder="https://example.com/image.jpg"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="submit" className="btn btn-primary">
                {editing ? 'Update Sweet' : 'Add Sweet'}
              </button>
              {editing && (
                <button type="button" className="btn btn-ghost" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Sweets Table */}
        <h3>Inventory</h3>
        {loading ? (
          <div className="loading">
            <div className="loading-spinner"></div>
          </div>
        ) : sweets.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"></div>
            <h3>No sweets in inventory</h3>
            <p className="text-muted">Add your first sweet using the form above</p>
          </div>
        ) : (
          <div
            style={{
              overflowX: 'auto',
              background: 'white',
              borderRadius: '12px',
              border: '1px solid var(--border)',
              marginBottom: '32px'
            }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--primary)', color: 'white' }}>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Name</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Category</th>
                  <th style={{ padding: '12px', textAlign: 'right', fontWeight: '600' }}>Price</th>
                  <th style={{ padding: '12px', textAlign: 'right', fontWeight: '600' }}>Stock</th>
                  <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sweets.map((sweet, idx) => (
                  <tr
                    key={sweet.id}
                    style={{
                      background: idx % 2 === 0 ? 'white' : 'var(--bg-light)',
                      borderBottom: '1px solid var(--border)'
                    }}
                  >
                    <td style={{ padding: '12px' }}>
                      <strong>{sweet.name}</strong>
                    </td>
                    <td style={{ padding: '12px', color: 'var(--text-secondary)' }}>
                      {sweet.category}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      <strong>₹{sweet.price.toFixed(2)}</strong>
                    </td>
                    <td
                      style={{
                        padding: '12px',
                        textAlign: 'right',
                        color: sweet.quantity <= 5 ? 'var(--error)' : 'var(--text-primary)',
                        fontWeight: sweet.quantity <= 5 ? '700' : 'normal'
                      }}
                    >
                      {sweet.quantity}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button
                          className="btn btn-ghost btn-small"
                          onClick={() => handleEdit(sweet)}
                          title="Edit sweet"
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-ghost btn-small"
                          onClick={() => handleRestock(sweet)}
                          title="Add to stock"
                        >
                          Restock
                        </button>
                        <button
                          className="btn btn-danger btn-small"
                          onClick={() => handleDelete(sweet)}
                          title="Delete sweet"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
