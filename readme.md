# LeaseFlow

Property management for small landlords — track properties, tenants, rent, and lease expiries in one dashboard.

**Live demo:** https://leaseflow-pt4f-six.vercel.app  
**Demo video:** https://www.loom.com/share/6e818c0a596749fa965775482e15f585  
**API:** https://leaseflow-aghc.onrender.com  
**API docs:** https://leaseflow-aghc.onrender.com/docs

> Register your own account on the live demo. Each account sees only its own data.

---

## Screenshots

**Landing page**
![Landing page](docs/screenshots/Landingpage.png)

**Dashboard**
![Dashboard](docs/screenshots/Dashboard.png)

**API documentation**
![API docs](docs/screenshots/ApiDocs.png)

## The problem

A landlord with 1–20 units tracks rent, leases, and tenant contacts in WhatsApp threads, spreadsheets, and notebooks. They lose track of who paid, when leases expire, and which unit is vacant.

LeaseFlow is one dashboard for all of it.

---

## What it does

**Core (backend-connected, persists in PostgreSQL):**
- **Auth** — register, log in, JWT-protected API, multi-tenant data isolation
- **Properties** — full CRUD (name, address, type, status, rent, image URL, notes)
- **Property status** — vacant / occupied / under maintenance, shown as a coloured badge
- **Tenants** — full CRUD, linked to a property, with lease start/end dates and rent-paid toggle
- **Property detail page** — `/properties/:id` scoped to one property, with its tenants and add-tenant form
- **Dashboard overview** — rent roll, occupancy rate, collection rate, leases ending ≤ 30 days, all computed from live data
- **Charts** — lease activity timeline, rent collection donut, rent-by-property bars, portfolio mix (recharts)
- **Calendar** — lease starts and ends visualised per month
- **Payments view** — filter tenants by paid/pending, mark paid inline (updates `rent_paid`)

**Dashboard extras (frontend-only, no persistence yet):**
- **Maintenance kanban** — open → in progress → done. Session state only until a `maintenance` table exists.
- **Reminders** — editable message template, `wa.me` click-to-chat links for pending tenants. No WhatsApp Business API integration.
- **Command palette** — ⌘K to jump between views.

**Planned, not built:**
- Partial payments (currently `rent_paid` is a boolean — see [Roadmap](#roadmap))
- Email sending for leases and reminders
- Image uploads (currently an image URL is pasted, not uploaded)
- Reviews / ratings from tenants
- Multi-unit buildings (each apartment is a separate property)
- Public listing + guest booking flow
- Automated tests
- Docker

---

## Tech stack

**Frontend**
- React 19 + TypeScript
- Vite
- React Router
- Tailwind CSS v4
- shadcn/ui (Base UI preset)
- motion (animations)
- recharts (charts)
- @phosphor-icons/react (icons)

**Backend**
- FastAPI
- Pydantic v2 (runtime validation)
- SQLAlchemy 2.x async + asyncpg
- PostgreSQL (Neon, pooled connection)
- python-jose (JWT) + bcrypt (password hashing)

**Infrastructure**
- Vercel (frontend)
- Render (backend, Python 3)
- Neon (managed PostgreSQL)

---

## Architecture
┌──────────────────────────────────────┐
│ React (Vercel) │
│ Components · Hooks · API layer │
└──────────────────┬───────────────────┘
│ HTTPS + JWT
┌──────────────────▼───────────────────┐
│ FastAPI (Render) │
│ Routes · Pydantic · SQLAlchemy │
└──────────────────┬───────────────────┘
│ asyncpg + SSL
┌──────────────────▼───────────────────┐
│ PostgreSQL (Neon) │
│ users · properties · tenants │
└──────────────────────────────────────┘

**The contract.** The frontend `Property` type (`frontend/src/types/index.ts`) and the backend `PropertyResponse` schema (`backend/app/schemas/property.py`) describe the same shape, written twice — `snake_case` on both sides, no mapping layer. When one changes, the other must change with it.

**Ownership.** Every property has an `owner_id` (UUID FK to `users.id`). Tenants have no owner column — they are scoped transitively through their property. Every query filters by the logged-in user; tenant queries `JOIN properties` and filter on `Property.owner_id`. A tenant requesting another user's property gets a 404, not a 403 — the resource's existence is not disclosed.

---

## Getting started

### Prerequisites
- Node.js 20+
- Python 3.11+
- A PostgreSQL database (local or [Neon](https://neon.tech) free tier)

### 1. Clone

```bash
git clone https://github.com/YOUR_USERNAME/leaseflow.git
cd leaseflow

cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # then fill in the values below
uvicorn app.main:app --reload
python -c "
import asyncio
from app.database import Base, engine
from app import models

async def init():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await engine.dispose()
    print('tables created')

asyncio.run(init())
"
cd frontend
npm install
cp .env.example .env.local
npm run dev
DATABASE_URL=postgresql+asyncpg://user:password@host/dbname
SECRET_KEY=change-me-to-a-long-random-string
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
CORS_ORIGINS=http://localhost:5173,https://your-app.vercel.app
python3 -c "import secrets; print(secrets.token_urlsafe(32))"
users
  id (UUID, pk) · email (unique) · name · hashed_password

properties
  id (UUID, pk) · owner_id (UUID FK → users.id)
  name · address · type · status · rent
  image_url (nullable) · notes (nullable)
  └── tenants (cascade delete)

tenants
  id (UUID, pk) · property_id (UUID FK → properties.id)
  name · phone · lease_start · lease_end · rent_paid (bool)
leaseflow/
├── frontend/
│   └── src/
│       ├── api/                  client.ts · auth.ts · properties.ts · tenants.ts
│       ├── components/
│       │   ├── properties/       PropertyCard · PropertyList · PropertyForm · PropertyDialog
│       │   ├── tenants/          TenantItem · TenantList · TenantForm
│       │   └── ui/               shadcn primitives · DatePicker · form-kit
│       ├── hooks/                useProperties · useTenants
│       ├── pages/                LandingPage · DashboardPage · PropertyDetailPage
│       ├── routes/               AppRoutes · ProtectedRoute
│       ├── types/index.ts        shared TypeScript types
│       └── App.tsx · main.tsx
│
└── backend/
    └── app/
        ├── main.py               FastAPI app + all routes
        ├── database.py           async engine, session, Base, get_db
        ├── models.py             SQLAlchemy: User, Property, Tenant
        ├── schemas/              Pydantic: user, property, tenant
        ├── routers/auth.py       register + login
        ├── dependencies.py       get_current_user
        ├── security.py           bcrypt hashing, JWT encode/decode
        └── config / env
