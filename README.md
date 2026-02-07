# Sweet Shop Management System

Full-stack app to manage and sell sweets. Includes user/admin auth, catalog, cart, and checkout.

---

## Backend Setup

- Python 3.10+
- MongoDB (local or cloud)

Install and run
```powershell
cd sweet-shop\backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API base: `http://localhost:8000/api`

---

## Frontend Setup

- Node.js 16+
- npm

Install and run
```powershell
cd frontend
npm install
npm run dev
```

Dev server: `http://localhost:5173`

---

## Environment

Backend (`sweet-shop/backend/app/.env`)
```
JWT_SECRET=your_secret_key
ADMIN_SECRET=admin_secret
MONGO_URI=mongodb://localhost:27017
MONGO_URL=mongodb://localhost:27017
DB_NAME=sweetshop
```

Frontend (`frontend/.env.local`)
```
VITE_API_BASE_URL=http://localhost:8000/api
```

`.env` files and `node_modules` are ignored by the root `.gitignore`.

---

## Features

- Authentication with JWT and admin role
- Sweets catalog with search and inventory management
- Cart and Swiggy-style cart drawer
- Checkout page with COD, UPI, and Card
- Protected routes and session handling

---

## API Endpoints

Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot`

Sweets
- `GET /api/sweets`
- `GET /api/sweets/search`
- `POST /api/sweets` (admin)
- `PUT /api/sweets/{id}` (admin)
- `DELETE /api/sweets/{id}` (admin)
- `POST /api/sweets/checkout` (place order)

Inventory
- `POST /api/sweets/{id}/restock` (admin)

Headers
```
Authorization: Bearer <token>
Content-Type: application/json
```

---

## Tests

```powershell
cd sweet-shop\backend
pytest -q
```

---

## Structure

```
sweet-shop-management-system/
├── frontend/
│   ├── src/
│   │   ├── pages/ (Login, Register, Home, Admin, Checkout)
│   │   ├── components/ (Header, CartDrawer, ProtectedRoute, SweetCard)
│   │   ├── context/ (CartContext)
│   │   ├── App.jsx, api.js, index.css, main.jsx
│   └── package.json
└── sweet-shop/
    ├── backend/
    │   ├── app/ (main.py, auth.py, sweets.py, db.py, schemas.py)
    │   └── tests/ (pytest)
    └── requirements.txt
```

---

## Notes

- CORS enabled in backend to allow browser clients
- Vite proxy config points to backend API
- JWT stored client-side with request interceptors

