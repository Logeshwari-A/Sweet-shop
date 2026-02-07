import React, { useEffect, useState, useMemo } from 'react'
import Header from '../components/Header'
import SweetCard from '../components/SweetCard'
import { fetchSweets, searchSweets, purchaseSweet, updateSweet, deleteSweet, restockSweet } from '../api'
import { getRole } from '../utils/auth'

export default function Home() {
  const [sweets, setSweets] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', category: '', price: '', quantity: '', image: '' })
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sortBy, setSortBy] = useState('relevance')
  const role = getRole()

  const loadSweets = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchSweets()
      setSweets(Array.isArray(data) ? data : [])
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || 'Failed to load sweets'
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSweets()
  }, [])

  useEffect(() => {
    const hasFilters =
      !!categoryFilter ||
      (minPrice !== '' && minPrice !== null) ||
      (maxPrice !== '' && maxPrice !== null)
    if (hasFilters) {
      handleSearch()
    } else {
      loadSweets()
    }
  }, [categoryFilter, minPrice, maxPrice])

  const handleSearch = async () => {
    const min = minPrice !== '' ? parseFloat(minPrice) : null
    const max = maxPrice !== '' ? parseFloat(maxPrice) : null

    setLoading(true)
    setError(null)
    try {
      const data = await searchSweets(searchQuery || '', categoryFilter || '', min, max)
      setSweets(Array.isArray(data) ? data : [])
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || 'Search failed'
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handlePurchase = async (sweet, amount) => {
    try {
      setSuccess(null)
      await purchaseSweet(sweet.id, amount || 1)
      setSuccess('Purchase successful')
      loadSweets()
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || 'Purchase failed'
      setError(errorMsg)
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
    setError(null)
    setSuccess(null)
    try {
      await deleteSweet(sweet.id)
      setSuccess('Sweet deleted')
      loadSweets()
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Delete failed')
    }
  }

  const handleRestock = async (sweet) => {
    const qty = prompt(`Add how many "${sweet.name}" to stock?`, '10')
    if (!qty || isNaN(qty)) return
    setError(null)
    setSuccess(null)
    try {
      await restockSweet(sweet.id, parseInt(qty))
      setSuccess('Restocked successfully')
      loadSweets()
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Restock failed')
    }
  }

  const handleUpdate = async (e) => {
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
      await updateSweet(editing.id, payload)
      setSuccess('Sweet updated')
      setEditing(null)
      setForm({ name: '', category: '', price: '', quantity: '', image: '' })
      loadSweets()
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Update failed')
    }
  }

  const categories = [...new Set(sweets.map(s => s.category))].sort()
  const displayedSweets = useMemo(() => {
    let list = Array.isArray(sweets) ? sweets.slice() : []
    if (inStockOnly) list = list.filter(s => (s.quantity || 0) > 0)
    if (sortBy === 'price_asc') list.sort((a, b) => a.price - b.price)
    else if (sortBy === 'price_desc') list.sort((a, b) => b.price - a.price)
    else if (sortBy === 'stock_desc') list.sort((a, b) => (b.quantity || 0) - (a.quantity || 0))
    else if (sortBy === 'name_asc') list.sort((a, b) => String(a.name).localeCompare(String(b.name)))
    return list
  }, [sweets, inStockOnly, sortBy])

  return (
    <div>
      <Header />
      <div className="container">
        <div style={{ marginTop: '32px', marginBottom: '24px' }}>
          <h1>Browse Our Sweets</h1>
          <p className="text-muted">Discover our premium selection of confectionery</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="topbar">
          <div className="toolbar">
            <div className="toolbar-left">
              <input
                type="text"
                className="search-input"
                placeholder="Search by sweet name"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
              />
              {categories.length > 0 && (
                <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                  <option value="">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}
              <input
                type="number"
                placeholder="Min ₹"
                value={minPrice}
                onChange={e => setMinPrice(e.target.value)}
                style={{ width: '120px' }}
              />
              <input
                type="number"
                placeholder="Max ₹"
                value={maxPrice}
                onChange={e => setMaxPrice(e.target.value)}
                style={{ width: '120px' }}
              />
            </div>
            <div className="toolbar-right">
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                />
                <span>In Stock Only</span>
              </label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="relevance">Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A–Z</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading">
            <div className="loading-spinner"></div>
            <p style={{ marginTop: '16px' }}>Loading sweets...</p>
          </div>
        ) : sweets.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">No sweets</div>
            <h3>No sweets available</h3>
            <p className="text-muted">
              {searchQuery || categoryFilter
                ? 'Try adjusting your search'
                : 'Check back soon!'}
            </p>
          </div>
        ) : (
          <>
            <p className="text-muted m-b-16">
              Showing {sweets.length} sweet{sweets.length !== 1 ? 's' : ''}
            </p>
            <div className="sweets-grid">
              {displayedSweets.map(sweet => (
                <SweetCard
                  key={sweet.id}
                  sweet={sweet}
                  onPurchase={handlePurchase}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onRestock={handleRestock}
                  admin={role === 'admin'}
                />
              ))}
            </div>
          </>
        )}

        {editing && (
          <div className="modal-backdrop">
            <div className="modal">
              <div className="modal-header">
                <h3>Edit Sweet</h3>
                <button className="btn btn-ghost btn-small" onClick={() => setEditing(null)}>Close</button>
              </div>
              <form className="form" onSubmit={handleUpdate}>
                <div className="form-group">
                  <label className="form-label">Sweet Name</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Price (₹)</label>
                    <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Quantity</label>
                    <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Image URL (Optional)</label>
                  <input type="text" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button type="submit" className="btn btn-primary">Update Sweet</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
