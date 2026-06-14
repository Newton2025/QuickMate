<p align="center">
  <h1 align="center">⚡ QuickMate</h1>
  <p align="center">
    <strong>AI-Powered Hyperlocal On-Demand Service Marketplace</strong>
  </p>
  <p align="center">
    Smart partner matching · Real-time dispatch · Live tracking · OTP authentication
  </p>
</p>

---

## 📖 Overview

**QuickMate** is a full-stack, production-ready on-demand service platform — think **Uber/Ola for local services**. It connects customers with nearby service partners (plumbers, electricians, cleaners, etc.) through intelligent AI-driven matching, real-time dispatch, and live location tracking.

The platform is built as a **three-service architecture**:

| Service | Tech Stack | Port |
|---------|-----------|------|
| **Frontend** | React 19 · TypeScript · Vite · Tailwind CSS 4 | `5173` |
| **Backend** | Node.js · Express · SQLite · Supabase Auth | `3000` |
| **AI Service** | Python · FastAPI · NumPy · WebSocket | `8000` |

---

## 🏗️ Architecture

```
QuickMate/
├── AI/                     # Python/FastAPI AI microservice
│   ├── app/
│   │   ├── api/            # REST endpoints (location, match, dispatch, rank, route)
│   │   ├── database/       # aiosqlite connection & schema
│   │   ├── ml/             # Machine learning models & scoring
│   │   ├── models/         # Pydantic data models
│   │   ├── services/       # Core business logic
│   │   │   ├── dispatch_service.py    # Uber-style job dispatch with mutex locking
│   │   │   ├── matching_service.py    # Haversine-based nearest partner matching
│   │   │   ├── ranking_service.py     # AI-powered partner ranking & scoring
│   │   │   └── route_service.py       # OSRM route & ETA calculation
│   │   ├── utils/          # Shared utilities
│   │   ├── websocket/      # Real-time WebSocket handlers & manager
│   │   └── main.py         # FastAPI app entry point
│   ├── requirements.txt
│   └── .env.example
│
├── Backend/                # Node.js/Express REST API
│   ├── src/
│   │   ├── config/         # App configuration
│   │   ├── controllers/    # Request handlers
│   │   ├── database/       # SQLite schema & initialization
│   │   ├── middleware/      # Auth, validation middleware
│   │   ├── routes/         # Express route definitions
│   │   │   ├── authRoutes.js
│   │   │   ├── bookingRoutes.js
│   │   │   ├── customerRoutes.js
│   │   │   ├── partnerRoutes.js
│   │   │   ├── paymentRoutes.js
│   │   │   ├── reviewRoutes.js
│   │   │   └── serviceCategoryRoutes.js
│   │   ├── services/       # Business logic layer
│   │   ├── utils/          # Helpers & encryption
│   │   └── app.js          # Express app setup
│   ├── server.js           # Server entry point
│   ├── package.json
│   └── .env.example
│
├── Frontend/               # React 19 SPA
│   ├── src/
│   │   ├── pages/          # Route pages
│   │   │   ├── Index.tsx           # Landing page
│   │   │   ├── Welcome.tsx         # Role selection
│   │   │   ├── CustomerSignup.tsx  # Customer OTP flow
│   │   │   ├── PartnerSignup.tsx   # Partner registration
│   │   │   ├── PartnerLogin.tsx    # Partner OTP login
│   │   │   ├── customer/           # Customer dashboard & booking
│   │   │   └── partner/            # Partner dashboard & jobs
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React context providers
│   │   ├── layouts/        # Page layouts
│   │   ├── lib/            # Utility functions
│   │   ├── assets/         # Static assets
│   │   ├── App.tsx         # Router & app shell
│   │   └── main.tsx        # React entry point
│   ├── index.html
│   ├── vite.config.ts
│   ├── package.json
│   └── .env.example
│
├── setup.bat               # One-click dependency installation
└── run.bat                 # One-click full-stack launcher
```

---

## ✨ Key Features

### 🤖 AI Service
- **Nearest Partner Matching** — Haversine formula + spatial indexing to find the closest available partners
- **Smart Dispatch Engine** — Uber/Ola-style job dispatch with mutex-locked acceptance (no double bookings)
- **AI-Powered Ranking** — Weighted scoring engine considering distance, rating, response time, and completion rate
- **Route & ETA Calculation** — Real-time routes via OSRM (Open Source Routing Machine)
- **Live Location Tracking** — WebSocket-based real-time position updates for partners and customers
- **Health Monitoring** — Built-in health check with database connectivity status

### 🛠️ Backend API
- **Phone OTP Authentication** — Supabase-powered OTP with dev fallback mode (`123456`)
- **JWT Session Management** — Secure token-based auth with configurable expiry
- **Service Categories** — Dynamic service category management
- **Booking Lifecycle** — Complete booking flow (create → assign → in-progress → complete)
- **Partner Management** — Registration, verification, profile management with encrypted bank details
- **Payment Tracking** — Payment status and history
- **Reviews & Ratings** — Customer review system with partner rating aggregation
- **SQLite Database** — Zero-config embedded database with auto-initialization

### 🎨 Frontend App
- **Modern React 19 SPA** — Built with TypeScript, Vite 7, and Tailwind CSS 4
- **Role-Based UI** — Separate flows for customers and service partners
- **OTP Login Flow** — Phone number verification with auto-redirect
- **Customer Dashboard** — Browse services, book partners, track jobs in real-time
- **Partner Dashboard** — Manage incoming jobs, update availability, track earnings
- **Responsive Design** — Optimized for desktop and mobile viewports
- **Radix UI Components** — Accessible dialogs, dropdowns, and popovers

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version | Required For |
|------|---------|-------------|
| **Node.js** | 18+ | Backend & Frontend |
| **Python** | 3.10+ | AI Service |
| **npm** | 9+ | Dependency management |

### 1. Clone the Repository

```bash
git clone https://github.com/Newton2025/QuickMate.git
cd QuickMate
```

### 2. One-Click Setup (Windows)

```bash
# Install all dependencies (Backend + Frontend)
setup.bat
```

### 3. Configure Environment Variables

Copy the example environment files and update them:

```bash
# Backend
cp Backend/.env.example Backend/.env

# AI Service
cp AI/.env.example AI/.env

# Frontend (optional)
cp Frontend/.env.example Frontend/.env
```

#### Backend `.env`
```env
PORT=3000
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
DEV_OTP_MODE=true                    # Set false in production
ENCRYPTION_KEY=your_32_char_key_here
DATABASE_PATH=./data/quickmate.db
```

#### AI Service `.env`
```env
AI_PORT=8000
AI_DATABASE_PATH=./data/ai.db
NODE_BACKEND_URL=http://localhost:3000
OSRM_BASE_URL=https://router.project-osrm.org
```

### 4. Run the Platform

```bash
# Start Backend + Frontend together (Windows)
run.bat
```

Or start each service individually:

```bash
# Backend
cd Backend && npm start

# Frontend
cd Frontend && npm run dev

# AI Service
cd AI && pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 5. Access the Application

| Service | URL |
|---------|-----|
| Frontend App | http://localhost:5173 |
| Backend API | http://localhost:3000 |
| Backend Health | http://localhost:3000/api/health |
| AI Service | http://localhost:8000 |
| AI Health | http://localhost:8000/health |
| API Docs (Swagger) | http://localhost:8000/docs |

> **Dev Mode:** Use OTP code `123456` when `DEV_OTP_MODE=true`

---

## 📡 API Reference

### Backend API (`/api`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/send-otp` | Send OTP to phone number |
| `POST` | `/api/auth/verify-otp` | Verify OTP and get JWT |
| `GET` | `/api/customers/profile` | Get customer profile |
| `PUT` | `/api/customers/profile` | Update customer profile |
| `GET` | `/api/partners/profile` | Get partner profile |
| `PUT` | `/api/partners/profile` | Update partner profile |
| `GET` | `/api/service-categories` | List all service categories |
| `POST` | `/api/bookings` | Create a new booking |
| `GET` | `/api/bookings` | List bookings |
| `PATCH` | `/api/bookings/:id/status` | Update booking status |
| `POST` | `/api/reviews` | Submit a review |
| `GET` | `/api/reviews/partner/:id` | Get partner reviews |
| `GET` | `/api/payments` | Payment history |

### AI Service API

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/location/update` | Update partner/customer location |
| `GET` | `/api/location/:id` | Get current location |
| `POST` | `/api/match/nearest` | Find nearest available partners |
| `POST` | `/api/dispatch/create` | Create a dispatch job |
| `POST` | `/api/dispatch/accept` | Partner accepts a dispatch |
| `POST` | `/api/dispatch/reject` | Partner rejects a dispatch |
| `POST` | `/api/rank/partners` | AI-ranked partner list |
| `GET` | `/api/route/eta` | Get route & ETA between points |
| `WS` | `/ws/{client_id}` | Real-time WebSocket connection |

---

## 🧰 Tech Stack

### Frontend
- **React 19** — Latest React with concurrent features
- **TypeScript** — Full type safety
- **Vite 7** — Lightning-fast dev server & build
- **Tailwind CSS 4** — Utility-first styling
- **React Router v6** — Client-side routing
- **Radix UI** — Accessible component primitives
- **Lucide React** — Beautiful icon library
- **Sonner** — Toast notification system

### Backend
- **Node.js 18+** — JavaScript runtime
- **Express 4** — Web framework
- **SQLite** (better-sqlite3) — Embedded database
- **Supabase** — Phone OTP authentication
- **JSON Web Tokens** — Session management
- **dotenv** — Environment configuration

### AI Service
- **Python 3.10+** — Core language
- **FastAPI** — Async web framework with auto-docs
- **Uvicorn** — ASGI server
- **NumPy** — Numerical computations for scoring
- **Haversine** — Distance calculation between GPS coordinates
- **aiosqlite** — Async SQLite for location data
- **WebSockets** — Real-time bidirectional communication
- **HTTPX** — Async HTTP client for OSRM integration
- **Pydantic** — Data validation & serialization

---

## 🔒 Security

- **OTP-based authentication** — No passwords stored
- **JWT tokens** with configurable expiry
- **Bank account encryption** at rest using AES
- **CORS protection** with whitelisted origins
- **Input validation** via Pydantic models (AI) and Express middleware (Backend)
- **Environment-based secrets** — No hardcoded credentials

---

## 📄 License

This project is proprietary. All rights reserved.

---

## 👤 Author

**Newton2025**
- GitHub: [@Newton2025](https://github.com/Newton2025)

---

<p align="center">
  Built with ❤️ using React · Node.js · FastAPI · AI
</p>
