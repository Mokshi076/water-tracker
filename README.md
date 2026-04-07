# 💧 AquaTrack — Water Usage Tracker

A full-stack water conservation web app built with **React** (frontend) and **Express** (backend).

## Features

- 🌐 **3D Animated Water Globe** — visualizes daily usage vs goal using Three.js
- 📊 **Dashboard** — area chart + pie chart + category breakdown
- ➕ **Log Usage** — log water by category with quick-fill buttons
- 📅 **History** — filterable, paginated usage log with delete support
- 💡 **Save Water Tips** — categorized tips with savings calculator
- ⚙️ **Settings** — household profile, goal comparison benchmarks
- 🎨 **Ocean-themed UI** — animated waves, particles, glassmorphism

---

## Project Structure

```
water-tracker/
├── backend/
│   ├── server.js         # Express API
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/   # Navbar, WaterGlobe, StatCard, WaveBackground
    │   ├── pages/        # Dashboard, LogUsage, History, Tips, Settings
    │   ├── utils/        # API helpers
    │   ├── App.js
    │   └── index.js
    └── package.json
```

---

## Quick Start

### 1. Start the Backend
```bash
cd backend
npm install
npm start
# API runs on http://localhost:5000
```

### 2. Start the Frontend
```bash
cd frontend
npm install
npm start
# App runs on http://localhost:3000
```

### 3. Open in browser
Visit `http://localhost:3000`

---

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/usage | Get usage entries (filterable) |
| POST | /api/usage | Log new water usage |
| PUT | /api/usage/:id | Update an entry |
| DELETE | /api/usage/:id | Delete an entry |
| GET | /api/stats | Dashboard statistics |
| GET | /api/tips | Water saving tips |
| GET | /api/household | Get household settings |
| PUT | /api/household | Update household settings |

---

## Tech Stack

**Frontend**
- React 18 + React Router v6
- Three.js + @react-three/fiber (3D Globe)
- Recharts (charts)
- Framer Motion (animations)
- react-hot-toast (notifications)

**Backend**
- Express.js
- In-memory data store (no DB setup required)
- CORS + body-parser

---

## Notes
- Data is stored in-memory; restarting the server resets it (except seed data)
- The frontend proxies `/api` requests to `http://localhost:5000`
- To use a real database, replace the in-memory arrays in `server.js` with a DB adapter
