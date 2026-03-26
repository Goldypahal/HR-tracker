# HR Bus Tracker — System Architecture

## Overview

Real-time bus tracking platform for Haryana Roadways.
Designed for 10 million daily active users across Android, iOS, and web.

---

## Tech Stack

### Backend
- **Runtime**: Node.js 20 + TypeScript 5.4
- **Framework**: Express 5.0
- **Real-time**: Socket.io 4.7 (WebSocket broadcast to clients)
- **Database**: PostgreSQL 16 + TimescaleDB (GPS history hypertable)
- **Cache**: Redis 7.2 (bus locations, sessions, route cache)
- **Message broker**: Apache Kafka 3.7 (GPS event stream)
- **MQTT broker**: EMQ X 5.6 (2-node cluster, device connections)
- **Auth**: JWT (15min access + 30d refresh tokens)

### Frontend (Web)
- **Framework**: React 19 + TypeScript 5.4
- **Build tool**: Vite 5.3
- **State**: Redux Toolkit 2.2
- **Maps**: Leaflet 1.9 + react-leaflet 4.2 (OSM tiles)
- **Styling**: Tailwind CSS 3.4
- **Animations**: Framer Motion 11

### Mobile
- **Framework**: Flutter (latest stable) + Dart
- **State**: Riverpod 2.5
- **Maps**: flutter_map 6.1 (OSM tiles)
- **Real-time**: socket_io_client + mqtt_client

### Infrastructure
- **Containers**: Docker + Docker Compose (dev), Kubernetes (prod)
- **CI/CD**: GitHub Actions (Node 20, actions v4)
- **Orchestration**: Kubernetes with HPA (3–20 backend pods)

---

## Data Flow

```
GPS Device (Bus)
    │
    ▼ MQTT (QoS 1)
EMQ X Cluster (2 nodes)
    │
    ▼ Kafka Producer
Kafka Topic: bus-locations (3 partitions)
    │
    ├──▶ Ingestion Worker
    │        └──▶ TimescaleDB (hypertable, batch insert every 5s)
    │        └──▶ Redis (latest position per bus, TTL 60s)
    │
    └──▶ Backend API
             └──▶ Socket.io (fan-out to subscribed web/mobile clients)
                       └──▶ Passenger sees bus move on map
```

---

## Database Schema

| Table | Engine | Purpose |
|---|---|---|
| `users` | PostgreSQL | Auth, profile, admin flag |
| `buses` | PostgreSQL | Fleet metadata |
| `bus_schedules` | PostgreSQL | Timetables, fares |
| `bus_location_history` | TimescaleDB hypertable | GPS history (10B+ rows) |
| `complaints` | PostgreSQL | User complaints + resolution |
| `notifications` | PostgreSQL | Government announcements |
| `faqs` | PostgreSQL | FAQ content |
| `recent_routes` | PostgreSQL | Last 10 routes per user |

TimescaleDB compression kicks in after 7 days. Data retention: 1 year.

---

## API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/send-otp` | Public | Send OTP to phone |
| POST | `/api/auth/verify-otp` | Public | Verify OTP, get JWT |
| POST | `/api/auth/refresh` | Public | Refresh access token |
| GET | `/api/buses` | Bearer | All active buses + last location |
| POST | `/api/buses` | Admin | Add new bus |
| GET | `/api/routes?from=X&to=Y` | Public | Search routes |
| GET | `/api/schedules` | Public | Bus timetables |
| POST | `/api/schedules` | Admin | Add schedule |
| GET | `/api/complaints` | Bearer | User's complaints |
| POST | `/api/complaints` | Bearer | File a complaint |
| PUT | `/api/complaints/:id` | Admin | Update complaint status |
| GET | `/api/notifications` | Public | Government announcements |
| POST | `/api/notifications` | Admin | Send announcement |
| GET | `/api/faq` | Public | All FAQs |
| POST | `/api/faq` | Admin | Add FAQ |
| PUT | `/api/users/me` | Bearer | Update profile |
| DELETE | `/api/users/me` | Bearer | Delete account |
| GET | `/api/users/recent-routes` | Bearer | Last 10 searched routes |
| GET | `/health` | Public | Service health check |

---

## Folder Structure

```
HR/
├── .env.example              # Template — copy to .env, never commit
├── .gitignore
├── docker-compose.yml        # Local dev — all services
├── ARCHITECTURE.md           # This file
├── ANDROID.md                # Android build notes
├── data-pdf/                 # Source PDFs (schedules, routes)
│
├── server/                   # Node.js backend
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts          # Express app entry
│       ├── middleware/
│       │   ├── auth.middleware.ts
│       │   └── error.middleware.ts
│       ├── routes/           # One file per resource
│       ├── services/
│       │   ├── db.service.ts
│       │   ├── redis.service.ts
│       │   └── socket.service.ts
│       ├── workers/
│       │   └── ingestion_worker.ts
│       └── utils/
│           └── init.sql      # DB schema + seed
│
├── client/                   # React web frontend
│   ├── Dockerfile
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
│       ├── api/              # Axios config + all API calls
│       ├── pages/            # One file per screen
│       ├── components/       # Reusable UI components
│       ├── store/            # Redux slices
│       └── types/            # TypeScript interfaces
│
├── hr_bus_tracker/           # Flutter mobile app
│   └── lib/
│       ├── main.dart
│       ├── core/             # Config, theme, routing
│       ├── data/             # Models, providers, mock data
│       └── presentation/     # Screens + widgets
│
├── k8s/                      # Kubernetes manifests
│   ├── 00-namespace-secrets.yaml
│   ├── 01-configmap.yaml
│   ├── 02-database.yaml      # TimescaleDB + Redis
│   ├── 03-backend.yaml       # API + worker + HPA
│   └── 04-frontend-ingress.yaml
│
└── .github/
    └── workflows/
        └── ci.yml            # Lint → Test → Build → Push
```

---

## Security Checklist

- [x] All secrets in `.env` / Kubernetes Secrets (never hardcoded)
- [x] JWT short-lived (15min) + refresh rotation
- [x] Rate limiting: 300 req/15min global, 10 req/15min on auth
- [x] Helmet.js security headers
- [x] Input validation with Joi on all POST/PUT routes
- [x] Non-root Docker user
- [x] CORS locked to known origins in production
- [ ] Twilio OTP (replace demo OTP before launch)
- [ ] HTTPS / TLS termination at ingress

---

## Local Development

```bash
# 1. Copy env template
cp .env.example .env
# Edit .env with your passwords

# 2. Start all services
docker-compose up -d

# 3. Backend dev server
cd server && npm install && npm run dev

# 4. Frontend dev server
cd client && npm install && npm run dev

# 5. Flutter app
cd hr_bus_tracker && flutter pub get && flutter run
```

## Production Deploy (Kubernetes)

```bash
# 1. Update image names in k8s/03-backend.yaml and k8s/04-frontend-ingress.yaml
# 2. Encode your secrets in base64 and update k8s/00-namespace-secrets.yaml
# 3. Apply all manifests
kubectl apply -f k8s/

# 4. Check status
kubectl get pods -n hr-tracker
kubectl get hpa -n hr-tracker
```
