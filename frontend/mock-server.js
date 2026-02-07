const express = require('express')
const cors = require('cors')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const { v4: uuidv4 } = require('uuid')

const app = express()
app.use(cors())
app.use(express.json())

const JWT_SECRET = process.env.JWT_SECRET || 'change-me'

const users = []
const sweets = []

function auth(req, res, next) {
  const h = req.headers.authorization || ''
  const m = h.match(/^Bearer (.+)$/)
  if (!m) return res.status(401).json({ detail: 'Invalid token' })
  try {
    const payload = jwt.verify(m[1], JWT_SECRET)
    req.user = payload
    next()
  } catch (e) {
    return res.status(401).json({ detail: 'Invalid token' })
  }
}

function adminOnly(req, res, next) {
  if (!req.user?.is_admin) return res.status(403).json({ detail: 'Admin privileges required' })
  next()
}

app.get('/api', (req, res) => {
  res.json({ message: 'Mock Sweet Shop API' })
})

app.post('/api/auth/register', async (req, res) => {
  const { username, email, password, admin_secret } = req.body || {}
  if (!username || !email || !password) return res.status(400).json({ detail: 'Missing fields' })
  const exists = users.find(u => u.email === email)
  if (exists) return res.status(400).json({ detail: 'Email already registered' })
  const is_admin = !!admin_secret && admin_secret === (process.env.ADMIN_SECRET || 'admin-secret')
  const password_hash = await bcrypt.hash(password, 10)
  const id = uuidv4()
  users.push({ id, username, email, password_hash, is_admin })
  res.json({ id, username, email, is_admin })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {}
  const user = users.find(u => u.email === email)
  if (!user) return res.status(400).json({ detail: 'Incorrect email or password' })
  const ok = await bcrypt.compare(password, user.password_hash)
  if (!ok) return res.status(400).json({ detail: 'Incorrect email or password' })
  const exp = Math.floor(Date.now() / 1000) + 60 * (parseInt(process.env.ACCESS_TOKEN_EXPIRE_MINUTES || '60', 10))
  const token = jwt.sign({ sub: user.id, is_admin: !!user.is_admin, exp }, JWT_SECRET)
  res.json({ access_token: token, token_type: 'bearer' })
})

app.post('/api/auth/forgot', (req, res) => {
  const { email } = req.body || {}
  if (!email) return res.status(400).json({ detail: 'Email is required' })
  const user = users.find(u => u.email === email)
  if (!user) return res.status(404).json({ detail: 'No account found for this email' })
  res.json({ ok: true })
})

app.post('/api/sweets', auth, (req, res) => {
  const { name, category, price, quantity, image } = req.body || {}
  if (!name || !category || typeof price !== 'number' || typeof quantity !== 'number') return res.status(400).json({ detail: 'Invalid sweet' })
  const id = uuidv4()
  const doc = { id, name, category, price, quantity, image }
  sweets.push(doc)
  res.json(doc)
})

app.get('/api/sweets', auth, (req, res) => {
  res.json(sweets.slice())
})

app.get('/api/sweets/search', auth, (req, res) => {
  const { name, category, min_price, max_price } = req.query
  let items = sweets.slice()
  if (name) {
    const t = String(name).toLowerCase()
    items = items.filter(s => String(s.name).toLowerCase().includes(t))
  }
  if (category) {
    items = items.filter(s => s.category === category)
  }
  if (min_price !== undefined) {
    const mp = parseFloat(min_price)
    items = items.filter(s => s.price >= mp)
  }
  if (max_price !== undefined) {
    const mp = parseFloat(max_price)
    items = items.filter(s => s.price <= mp)
  }
  res.json(items)
})

app.put('/api/sweets/:id', auth, (req, res) => {
  const { id } = req.params
  const idx = sweets.findIndex(s => s.id === id)
  if (idx === -1) return res.status(404).json({ detail: 'Sweet not found' })
  const { name, category, price, quantity, image } = req.body || {}
  const updated = { ...sweets[idx], name, category, price, quantity, image }
  sweets[idx] = updated
  res.json(updated)
})

app.delete('/api/sweets/:id', auth, adminOnly, (req, res) => {
  const { id } = req.params
  const idx = sweets.findIndex(s => s.id === id)
  if (idx === -1) return res.status(404).json({ detail: 'Sweet not found' })
  sweets.splice(idx, 1)
  res.json({ deleted: true })
})

app.post('/api/sweets/:id/purchase', auth, (req, res) => {
  const { id } = req.params
  const { amount } = req.body || {}
  const sweet = sweets.find(s => s.id === id)
  if (!sweet) return res.status(404).json({ detail: 'Sweet not found' })
  if (!amount || sweet.quantity < amount) return res.status(400).json({ detail: 'Insufficient quantity' })
  sweet.quantity -= amount
  res.json({ id, quantity: sweet.quantity })
})

app.post('/api/sweets/:id/restock', auth, adminOnly, (req, res) => {
  const { id } = req.params
  const { amount } = req.body || {}
  const sweet = sweets.find(s => s.id === id)
  if (!sweet) return res.status(404).json({ detail: 'Sweet not found' })
  sweet.quantity += amount || 0
  res.json({ id, quantity: sweet.quantity })
})

const port = parseInt(process.env.PORT || '8000', 10)
app.listen(port, () => {
  if (sweets.length === 0) {
    const seed = [
      { name: 'Gulab Jamun', category: 'Indian Sweets', price: 250, quantity: 24, image: 'https://images.unsplash.com/photo-1608755722840-47c4f2c89551?q=80&w=800&auto=format&fit=crop' },
      { name: 'Rasgulla', category: 'Indian Sweets', price: 220, quantity: 18, image: 'https://images.unsplash.com/photo-1625944557724-93d9f5835f22?q=80&w=800&auto=format&fit=crop' },
      { name: 'Kaju Katli', category: 'Indian Sweets', price: 480, quantity: 12, image: 'https://images.unsplash.com/photo-1600750384765-0aa9096871f0?q=80&w=800&auto=format&fit=crop' },
      { name: 'Ladoo', category: 'Indian Sweets', price: 180, quantity: 36, image: 'https://images.unsplash.com/photo-1608755718068-0c1bdeadb20c?q=80&w=800&auto=format&fit=crop' },
      { name: 'Chocolate Truffle', category: 'Chocolate', price: 320, quantity: 20, image: 'https://images.unsplash.com/photo-1606313564200-9daaf094dc30?q=80&w=800&auto=format&fit=crop' }
    ]
    seed.forEach(s => {
      const id = uuidv4()
      sweets.push({ id, ...s })
    })
  }
  process.stdout.write(`Mock API listening on http://localhost:${port}\n`)
})
