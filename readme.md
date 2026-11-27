# LeaseFlow

A property management app for small landlords — track properties, tenants,
rent payments, and lease expiries in one place.

> **Status:** In development — Properties CRUD is working end-to-end
> (React + TypeScript frontend, FastAPI backend). Tenants, payments, auth,
> and database persistence are in progress.

---

## The problem

Small landlords (1–20 units) manage rent, leases, and tenants in
WhatsApp threads, spreadsheets, and notebooks. They lose track of
who's paid, when leases expire, and which tenant reported what.

LeaseFlow is one dashboard for all of it.

---

## Features

### Working now
- **Properties** — add, view, delete properties (name, address, type, rent, image, notes)
- Typed end-to-end (TypeScript types mirror Pydantic schemas)
- Loading, error, and empty states
- Responsive card grid with shadcn/ui components

### In progress
- **Edit property** (PUT endpoint)
- **Tenants** — CRUD, linked to a property, lease dates
- **Payments** — mark rent paid per month, payment history

### Planned
- **Authentication** — JWT login, each landlord sees only their own data
- **PostgreSQL** — replace in-memory storage with a real database
- **Dashboard** — who owes rent this month, upcoming lease expiries
- **Search & filter** — by property, tenant, paid/unpaid
- **Deployment** — Vercel (frontend) + Render (backend)

---

## Screenshots

_Add screenshots here once deployed. Interviewers look at these before
reading anything else._

| Property list | Add property |
|---|---|
| _(screenshot)_ | _(screenshot)_ |

---

## Tech stack

**Frontend**
- React 19 + TypeScript
- Vite
- React Router
- Tailwind CSS v4
- shadcn/ui (Base UI)

**Backend**
- FastAPI
- Pydantic v2 (validation)
- Uvicorn
- _PostgreSQL + SQLAlchemy (planned)_

**Tooling**
- ESLint + TypeScript strict mode
- Git

---

## Architecture
─────────────────────────────┐
│ React Components (UI) │ PropertyCard, PropertyList, PropertyForm
└──────────────┬──────────────┘
│ props
┌──────────────▼──────────────┐
│ Hooks (state + logic) │ useProperties
└──────────────┬──────────────┘
│ calls
┌──────────────▼──────────────┐
│ API layer (HTTP) │ api/properties.ts → client.ts → fetch
└──────────────┬──────────────┘
│ HTTP + CORS
┌──────────────▼──────────────┐
│ FastAPI │ routers → Pydantic → storage
└─────────────────────────────┘



**Key principle:** the frontend `Property` type (`src/types/index.ts`)
and the backend `PropertyResponse` schema (`app/schemas/property.py`)
are the same contract, written twice — snake_case on both sides, no
mapping layer. When one changes, the other must change with it.

---

## Getting started

### Prerequisites
- Node.js 20+
- Python 3.11+
- Git

### 1. Clone

```bash
git clone https://github.com/---/leaseflow.git
cd leaseflow

cd frontend
npm install
cp .env.example .env.local
npm run dev


leaseflow/
├── frontend/
│   ├── src/
│   │   ├── types/index.ts          # shared TS types (Property, Tenant, Payment)
│   │   ├── api/
│   │   │   ├── client.ts           # fetch wrapper: base URL, auth, errors
│   │   │   ├── properties.ts       # property endpoints
│   │   │   ├── tenants.ts          # tenant endpoints
│   │   │   └── payments.ts         # payment endpoints
│   │   ├── hooks/
│   │   │   ├── useProperties.ts    # state + CRUD for properties
│   │   │   ├── useTenants.ts
│   │   │   └── usePayments.ts
│   │   ├── components/
│   │   │   ├── ui/                 # shadcn/ui primitives
│   │   │   ├── PropertyCard.tsx
│   │   │   ├── PropertyList.tsx
│   │   │   ├── PropertyForm.tsx
│   │   │   └── PropertyDialog.tsx
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   └── package.json
│
└── backend/
    ├── app/
    │   ├── main.py                 # FastAPI app + routes
    │   ├── schemas/
    │   │   └── property.py         # Pydantic models
    │   └── __init__.py
    ├── requirements.txt
    └── .env.example
