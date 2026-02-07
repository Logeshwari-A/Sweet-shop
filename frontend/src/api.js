import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

const instance = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' }
})

instance.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token')
  if (token) {
    cfg.headers.Authorization = `Bearer ${token}`
  }
  return cfg
})

instance.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Auth endpoints
export async function register(username, email, password, adminSecret) {
  const payload = { username, email, password }
  if (adminSecret) payload.admin_secret = adminSecret
  const response = await instance.post('/auth/register', payload)
  return response.data
}

export async function login(email, password) {
  const response = await instance.post('/auth/login', { email, password })
  return response.data
}

export async function forgotPassword(email) {
  const response = await instance.post('/auth/forgot', { email })
  return response.data
}

// Sweets endpoints
export async function fetchSweets() {
  const response = await instance.get('/sweets')
  return response.data
}

export async function searchSweets(name, category, minPrice, maxPrice) {
  const params = {}
  if (name) params.name = name
  if (category) params.category = category
  if (minPrice !== undefined && minPrice !== null) params.min_price = minPrice
  if (maxPrice !== undefined && maxPrice !== null) params.max_price = maxPrice
  const response = await instance.get('/sweets/search', { params })
  return response.data
}

export async function addSweet(sweet) {
  const response = await instance.post('/sweets', sweet)
  return response.data
}

export async function updateSweet(id, sweet) {
  const response = await instance.put(`/sweets/${id}`, sweet)
  return response.data
}

export async function deleteSweet(id) {
  const response = await instance.delete(`/sweets/${id}`)
  return response.data
}

// Inventory endpoints
export async function purchaseSweet(id, amount) {
  const response = await instance.post(`/sweets/${id}/purchase`, { amount })
  return response.data
}

export async function restockSweet(id, amount) {
  const response = await instance.post(`/sweets/${id}/restock`, { amount })
  return response.data
}

// Checkout
export async function checkoutOrder(items, paymentMethod, address) {
  const payload = { items, payment_method: paymentMethod, address }
  const response = await instance.post('/sweets/checkout', payload)
  return response.data
}

export default instance
