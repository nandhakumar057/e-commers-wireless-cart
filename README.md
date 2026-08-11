# 🛍️ ShopSphere — Modern E-Commerce Platform

A full-stack e-commerce platform with a React storefront, an admin dashboard, and a REST API backed by Supabase (PostgreSQL + Auth).

## ✨ Features

- **Storefront** — product catalog with search, filters, sorting & pagination; product detail pages with reviews; wishlist; cart with saved-for-later; coupon discounts; checkout with Razorpay payments (mock mode by default)
- **Auth** — register/login with JWT (Supabase Auth), refresh tokens, profile & address management, email verification
- **Admin dashboard** — analytics, product/category/coupon management, order management, user management, review moderation
- **Notifications** — in-app notification bell for orders, payments and promos

## 🧱 Tech Stack

| Layer     | Tech |
|-----------|------|
| Frontend  | React 18, Vite, Tailwind CSS 4, Redux Toolkit, React Router, Framer Motion, Chart.js |
| Backend   | Node.js, Express, Zod, JWT |
| Database  | Supabase (PostgreSQL + Auth), accessed via `@supabase/supabase-js` |
| Payments  | Razorpay (mock mode when keys are absent) |
| Media     | Cloudinary (falls back to picsum.photos image URLs) |
| Email     | Nodemailer / SMTP (falls back to console logging) |

## 📁 Project Structure

```
├── server/            # Express API
│   ├── src/
│   │   ├── controllers/   # Route handlers (auth, products, orders, admin, …)
│   │   ├── routes/        # API route definitions
│   │   ├── middleware/    # Auth, upload, rate-limit, validation, errors
│   │   ├── config/        # Env config, Supabase/Cloudinary/Razorpay clients
│   │   ├── db/schema.sql  # Supabase SQL schema — run this first
│   │   ├── seed/          # Demo data seeder
│   │   └── utils/         # Helpers, validators, transformers, email/notify
│   └── server.js          # App entry point
├── client/            # React storefront + admin dashboard (Vite)
│   └── src/
│       ├── pages/         # Storefront + admin pages
│       ├── components/    # Shared UI components
│       ├── store/         # Redux slices (auth, cart, products, orders, admin…)
│       └── api/           # Axios instance + API helpers
└── package.json       # Root workspace (runs server + client together)
```

## ✅ Prerequisites

- **Node.js ≥ 18** and npm
- A **Supabase project** (free tier is fine) — [supabase.com](https://supabase.com)

> **Note on ports:** macOS reserves port 5000 for Control Center, so this project runs the API on **5002** and the Vite client on **5173** (or **5174** if 5173 is already in use). The Vite dev server proxies `/api` → `http://localhost:5002`.

## 🚀 Getting Started

### 1. Install dependencies

```bash
npm install
```

(npm workspaces installs both `server` and `client` dependencies.)

### 2. Create the Supabase schema

1. Open your Supabase project → **SQL Editor** → **New query**
2. Run the contents of `server/src/db/schema.sql` — this creates all tables (`users`, `categories`, `products`, `reviews`, `carts`, `cart_items`, `wishlists`, `orders`, `payments`, `coupons`, `addresses`, `notifications`), enums, indexes and the `updated_at` trigger.

### 3. Configure environment variables

Copy the templates and fill them in:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**`server/.env`** — the essential variables:

```env
NODE_ENV=development
PORT=5002                          # 5000 is taken by macOS Control Center
CLIENT_URL=http://localhost:5173

# Supabase (Dashboard → Project Settings → API Keys)
SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key   # required for auth/register + writes
```

- **`SUPABASE_SERVICE_ROLE_KEY`** (secret) is **required** for registration, admin operations and seeding. Keep it server-side only.
- If only the anon key is configured, the API boots in read-only mode (public reads work, auth/register return a helpful 503).

**Optional integrations** (the app runs without them, in mock modes):

| Variable | Purpose | When missing |
|----------|---------|--------------|
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Real payments | Checkout runs in **mock payment mode** (no real charges) |
| `CLOUDINARY_CLOUD_NAME` / `API_KEY` / `API_SECRET` | Image uploads | picsum.photos URLs are used |
| `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` / `MAIL_FROM` | Transactional email | Emails are **logged to the console** |

**`client/.env`**:

```env
VITE_API_URL=                     # leave empty in dev — Vite proxies /api → localhost:5002
VITE_RAZORPAY_KEY_ID=             # public Razorpay key (optional; mock mode otherwise)
```

### 4. Seed demo data

```bash
npm run seed
```

This wipes and re-creates the demo dataset (categories, 36 products, reviews, coupons, addresses) and creates two auth accounts:

| Role     | Email                | Password   |
|----------|----------------------|------------|
| Admin    | `admin@shopsphere.com` | `Admin@123` |
| Customer | `demo@shopsphere.com`  | `Demo@123`  |

It also inserts coupons you can try at checkout: **`WELCOME10`**, **`SAVE20`**, **`FLAT100`**.

> Seeding uses the Supabase **admin API**, so it requires `SUPABASE_SERVICE_ROLE_KEY` in `server/.env`.

### 5. Run the dev servers

```bash
npm run dev
```

- 🌐 Storefront: **http://localhost:5173** (or **5174** if 5173 is busy — check the Vite output)
- 🔌 API: **http://localhost:5002** — health check at http://localhost:5002/api/health

Run them separately if you prefer:

```bash
npm run dev:server   # API only (nodemon, port 5002)
npm run dev:client   # Vite only (port 5173)
```

## 📦 Available Scripts (root)

| Command            | Description                                   |
|--------------------|-----------------------------------------------|
| `npm run dev`      | Run API + client together (concurrently)      |
| `npm run dev:server` | Run the Express API only                    |
| `npm run dev:client` | Run the Vite client only                    |
| `npm run build`    | Production build of the client                |
| `npm start`        | Run the API in production mode                |
| `npm run seed`     | Reset and re-seed demo data                   |

## 🔌 API Overview

Base URL: `http://localhost:5002/api`

- `GET /health` — service health
- `POST /auth/register` · `POST /auth/login` · `POST /auth/refresh`
- `GET /products` · `GET /products/:id` · `GET /categories` · `GET /reviews/product/:id`
- `GET/POST/PATCH /cart/*` · `/wishlist/*` · `/orders/*` · `/coupons/apply`
- `POST /payments/order` · `POST /payments/verify` (Razorpay)
- `/admin/*` — dashboard endpoints (admin role required)

## ☁️ Deploying to Vercel (server + site on one URL)

The repo ships a `vercel.json` that deploys the Express server as a Vercel serverless function, bundles the built client, and routes all traffic to it — so the **API and the website are served from the same URL** (in production, `server.js` serves `client/dist` and falls back to `index.html` for SPA routes).

### 1. Set environment variables (Vercel dashboard)

Because `server/.env` is gitignored, you must add the variables in **Vercel → Project → Settings → Environment Variables** (add for *Production*, and Preview/Development too if needed):

| Name | Value |
|------|-------|
| `SUPABASE_URL` | `https://YOUR-PROJECT-REF.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | the `service_role` secret key (required for auth, writes, seeding) |
| `SUPABASE_ANON_KEY` | the `anon` public key (optional — server falls back to `service_role`) |
| `CLIENT_URL` | your deployed site URL, e.g. `https://your-app.vercel.app` |

> **Missing these → `GET /api/products` fails with 500 `Cannot read properties of null (reading 'from')`** — the Supabase client is `null` because no URL/key was provided.

### 2. Deploy

- **Project root directory:** repo root (where `vercel.json` lives)
- **Build command:** `npm run build` (set in `vercel.json`; builds the client into `client/dist`)
- Push to GitHub (if auto-deploy is on) or click **Deploy** in the dashboard

### 3. Verify

- `https://your-app.vercel.app/api/health` → `{"success":true,"message":"ShopSphere API is healthy"}`
- `https://your-app.vercel.app/` → the ShopSphere storefront
- `https://your-app.vercel.app/api/products` → product JSON (no 500)

> The API root `/` intentionally returns `{"name":"ShopSphere API","version":"1.0.0","docs":"/api/health"}` — that is normal, not an error.

## 🛠 Troubleshooting

- **"Port 5173 is in use"** — another dev server (e.g. a different project) holds the port. Vite automatically falls back to 5174; use the port printed in the Vite output.
- **`SUPABASE_ANON_KEY is invalid for this project`** — the anon key in `server/.env` doesn't match the project in `SUPABASE_URL`. Paste the correct key from Dashboard → Project Settings → API Keys. The server falls back to the service-role key in the meantime, so auth still works.
- **"Registration is unavailable" (503)** — `SUPABASE_SERVICE_ROLE_KEY` is missing from `server/.env`.
- **Seed fails** — confirm `SUPABASE_SERVICE_ROLE_KEY` is set and the schema from `server/src/db/schema.sql` has been run.
