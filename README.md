<div align="center">

# 🚀 CryptoEdge Platform

**Production-ready, AI-powered crypto trading platform**

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript)](https://typescriptlang.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-green?logo=fastapi)](https://fastapi.tiangolo.com)
[![Docker](https://img.shields.io/badge/Docker-Compose-blue?logo=docker)](https://docker.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-informational?logo=postgresql)](https://postgresql.org)

</div>

---

## 📁 Monorepo Structure

```
CryptoTradingPlatform/
├── apps/
│   ├── frontend/          # Next.js 14 + TypeScript + Tailwind CSS
│   ├── backend/           # Node.js + Express + Prisma (PostgreSQL) + Redis
│   └── ml/                # Python FastAPI — price prediction & sentiment
├── packages/
│   ├── shared-types/      # Shared TypeScript types (used by frontend & backend)
│   └── tsconfig-base/     # Base TypeScript config
├── infra/
│   └── nginx/             # Nginx reverse proxy config
├── docker-compose.yml     # Full-stack Docker orchestration
├── .env.example           # Root environment variable template
└── package.json           # NPM workspaces monorepo root
```

---

## 🛠️ Prerequisites

| Tool | Version |
|------|---------|
| Node.js | `>= 18.x` |
| npm | `>= 9.x` |
| Python | `>= 3.11` |
| Docker | latest |
| Docker Compose | `>= 2.x` |

---

## ⚡ Quick Start

### 1. Clone and configure environment

```bash
git clone https://github.com/your-org/cryptoedge.git
cd cryptoedge

# Copy and fill environment variables
cp .env.example .env
```

Edit `.env` with your actual secrets (JWT_SECRET, DB password, API keys, etc.).

---

### 2. Run with Docker (recommended)

```bash
# Build and launch all services
npm run docker:build
npm run docker:up

# Or in one step:
docker compose up -d --build
```

**Service URLs after launch:**

| Service | URL |
|---------|-----|
| 🌐 Frontend | http://localhost:3000 |
| ⚙️  Backend API | http://localhost:4000/api/v1 |
| 🤖 ML Service | http://localhost:8000/docs |
| 📊 Backend Health | http://localhost:4000/health |
| 🔀 Nginx Gateway | http://localhost:80 |

---

### 3. Local Development (without Docker)

#### Backend

```bash
cd apps/backend

cp .env.example .env         # fill in values

npm install
npm run db:generate          # Generate Prisma client
npm run db:migrate           # Run migrations
npm run db:seed              # Seed demo data
npm run dev                  # Start Express on :4000
```

#### Frontend

```bash
cd apps/frontend

cp .env.example .env.local   # fill in values
npm install
npm run dev                  # Start Next.js on :3000
```

#### ML Service

```bash
cd apps/ml

cp .env.example .env
python -m venv .venv
.venv\Scripts\activate       # Windows
# source .venv/bin/activate  # macOS/Linux

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

---

## 🗄️ Database

### Run migrations
```bash
npm run db:migrate --workspace=apps/backend
```

### Reset database (dev only)
```bash
cd apps/backend
npx prisma migrate reset
```

### Prisma Studio (visual DB browser)
```bash
npm run db:studio --workspace=apps/backend
```

---

## 🐳 Docker Commands

```bash
# Start all services in background
npm run docker:up

# Stop all services
npm run docker:down

# Rebuild images
npm run docker:build

# Tail all logs
npm run docker:logs

# Shell into a service
docker exec -it cryptoedge_backend sh
docker exec -it cryptoedge_postgres psql -U cryptoedge_user cryptoedge
docker exec -it cryptoedge_redis redis-cli -a <REDIS_PASSWORD>
```

---

## 🏗️ Architecture

```
Browser
  │
  ▼
Nginx (port 80)
  ├── /               → Frontend (Next.js  :3000)
  ├── /api/           → Backend  (Express  :4000)
  ├── /socket.io/     → Backend WebSocket  :4000
  └── /ml/            → ML Service         :8000
         │                    │
         ▼                    ▼
    PostgreSQL            Redis Cache
    (Prisma ORM)     (tickers, predictions)
```

---

## 📡 API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login → returns JWT |

### Trading (requires `Authorization: Bearer <token>`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/market/tickers` | Live tickers (Redis cached) |
| GET | `/api/v1/trades` | List user trades (paginated) |
| POST | `/api/v1/trades` | Place a trade |
| GET | `/api/v1/portfolio` | Portfolio holdings summary |
| GET | `/api/v1/users/me` | Current user profile |

### ML Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/predict/{symbol}?horizon=1d` | Price prediction |
| GET | `/sentiment/{symbol}` | Sentiment analysis |
| GET | `/health` | Health check |

> Full Swagger docs: **http://localhost:8000/docs**

---

## 🔌 WebSocket Events

Connect with `socket.io-client`, pass your JWT in `auth.token`:

```ts
const socket = io('ws://localhost:4000', { auth: { token: accessToken } });

socket.emit('subscribe', 'BTC');       // Subscribe to BTC ticker
socket.on('ticker_update', (msg) => console.log(msg));
socket.on('trade_update', (msg) => console.log(msg));
```

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14, TypeScript, Tailwind CSS, Zustand, TanStack Query |
| **Backend** | Node.js, Express, TypeScript, Prisma, Socket.io, JWT, Winston |
| **Database** | PostgreSQL 16 |
| **Cache** | Redis 7 |
| **ML Service** | Python 3.11, FastAPI, scikit-learn, pandas, numpy |
| **Proxy** | Nginx |
| **Containers** | Docker, Docker Compose |
| **Shared** | NPM Workspaces, TypeScript shared types |

---

## 🤖 ML Service — Extending Models

The ML service ships with mock implementations that return randomised data. To plug in real models:

1. **Price Prediction** (`apps/ml/app/routers/predict.py`)
   - Replace the mock block with `joblib.load(model_path)` and feature engineering from Binance/CoinGecko OHLCV data.

2. **Sentiment Analysis** (`apps/ml/app/routers/sentiment.py`)
   - Feed a news/social scraper into an NLP pipeline (e.g. HuggingFace `transformers`).

All results are Redis-cached to protect rate limits and reduce latency.

---

## 🔐 Security

- JWT authentication on all protected routes
- bcrypt password hashing (12 rounds)
- Helmet.js security headers
- Express rate limiting (500 req / 15 min)
- Nginx rate limiting per IP
- Non-root Docker users
- Environment variables never committed — always use `.env`

---

## 📄 License

MIT © CryptoEdge Team
