# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Full-stack SaaS business management system for small businesses, with a specialized module for nail salon management (Mystic Nails). Multi-tenant: each record is scoped to a `negocio_id`.

## Development Commands

All commands run from the `api/` directory.

```bash
# Install dependencies
cd api && npm install

# Start production server
npm start          # node server.js

# Start development server (auto-reload)
npm run dev        # nodemon server.js
```

There is no build step, linter, or test suite — this is a vanilla Node.js + vanilla JS project.

**Database setup:**
```bash
mysql -u root -p < sql/schema.sql
```
Default demo credentials: `admin@gestion.com` / `password`

**Environment variables** (required in `api/.env`):
```
DB_HOST=localhost
DB_USER=saas_user
DB_PASS=...
DB_NAME=gestion_negocios
JWT_SECRET=...
PORT=3000
```

## Architecture

### Backend (`api/server.js`)

Single-file Express app (~964 lines). All routes, middleware, and DB logic live here — no separate controller or model layers.

**Request flow:**
```
HTTP Request → CORS middleware → JWT auth middleware (verifyToken) → Route handler → mysql2 pool query → JSON response
```

**Auth:** JWT stored in client `localStorage`. The `verifyToken` middleware validates it on every protected route. Admin role (`rol === 'admin'`) gates business and user management endpoints.

**Database:** MySQL 8.0 via `mysql2` promise pool. All queries use parameterized statements (`?` placeholders). No ORM. Transactions are used for multi-step operations (order creation, appointment booking).

**Multi-tenancy:** Every table has a `negocio_id` column. Routes filter by `req.user.negocio_id` decoded from the JWT — tenants are isolated at the query level, not schema level.

### Frontend (`public/`)

Single-page application — `index.html` is the entire UI (~746 lines). JavaScript is split across three files:
- `js/api.js` — Centralized fetch wrapper that attaches the JWT header and handles errors uniformly
- `js/auth.js` — Auth state (login/logout, token storage)
- `js/common.js` — Shared utilities

No frontend framework or bundler. The Nginx config serves `public/` as static files and proxies `/api/*` to Node on port 3000.

### Database (`sql/schema.sql`)

~17 tables. Key relationships:
- `negocios` → `usuarios`, `productos`, `pedidos`, `clientes`, `gastos_fijos`
- `pedidos` → `pedido_items` (line items) → auto-generates `cuentas` (accounts receivable) on credit orders
- `citas` (appointments) → `cita_servicios` (services rendered) + `depositos` (deposits)
- `manicuristas` → `horarios_manicurista` (availability per day-of-week)
- `touch_up_reglas` — rule table: days since last visit → discount percentage

### Key Business Logic

- **Product margin:** accounts for a waste (`merma`) percentage in cost calculation
- **Appointments:** availability is checked against `horarios_manicurista` before booking; supports local vs. foreign client pricing
- **Touch-up discounts:** rule-based lookup on days elapsed since client's last appointment
- **Monthly reports:** aggregated from `pedidos`, `pedido_items`, and `cuentas`

## Deployment

Production runs on Ubuntu 24.04 with Nginx + PM2. The `instalar.sh` script automates the full server setup. Nginx config is at `config/nginx.conf` — proxies `/api` to Node, serves `/public` as static.
