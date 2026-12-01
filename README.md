# Todo App Fullstack

A fullstack Task Management application built with **NestJS**, **TypeORM**, **MySQL**, and **Next.js**, featuring JWT Access/Refresh token rotation, role-based access control (RBAC), per-user task isolation, filtering/pagination, and an interactive Admin Dashboard.

## Tech Stack

- **Frontend (`client/`)**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Axios
- **Backend (`server/`)**: NestJS 11, TypeScript, TypeORM (with Migrations), MySQL, Passport (Local + JWT), `class-validator`, `bcrypt`

## Key Features

- **Authentication & Token Rotation**:
  - Registration and login with BCrypt password hashing and normalized emails
  - Short-lived Access Token (`15m`) + rotating Refresh Token (`7d`) stored as a SHA-256 hash in MySQL
  - Client tokens stored in browser `sessionStorage` (cleared when the browser session ends)
  - Axios single-flight refresh queue interceptor to transparently renew expired access tokens
  - Automatic default Admin account initialization on server startup (`AdminSeederService`)
  - Custom rate limiting on `/auth/login`, `/auth/register`, and `/auth/refresh`
- **Task Workspace**:
  - Full CRUD with `title`, `description`, `status` (`todo`, `in_progress`, `done`), `priority` (`low`, `medium`, `high`), and `dueDate`
  - Debounced search, status/priority filtering, sorting (`createdAt`, `dueDate`, `priority`, `title`), and server-side pagination
  - Task summary KPIs (`total`, `todo`, `inProgress`, `done`, `overdue`)
  - Inline status switching, edit modal, and custom delete confirmation modal
- **Security & Admin Dashboard**:
  - Per-user ownership enforcement on every Todo endpoint (`403 Forbidden` on cross-user access)
  - Global `AllExceptionsFilter` for standardized error payloads and `SecurityHeadersMiddleware`
  - Admin Dashboard (`/admin`) with user search, pagination, system-wide stats, account enable/disable, and role management (with self-lockout protection)

## Project Structure

```text
todo_app/
├── client/          # Next.js frontend (port 3000)
├── server/          # NestJS REST API (port 3001)
└── docs/            # Architecture, API, and schema documentation
```

## Getting Started

### Prerequisites

- Node.js 18+
- MySQL 8+

### 1. Configure Backend

```bash
cd server
npm install
cp .env.example .env
```

Update `server/.env` with your MySQL credentials, `JWT_SECRET`, `JWT_REFRESH_SECRET`, and `ADMIN_PASSWORD`.

Initialize the database and run TypeORM migrations (the default admin account is automatically seeded on server startup if it does not exist yet):

```bash
npx ts-node scripts/init-db.ts
npm run migration:run
```

Start the API server:

```bash
npm run start:dev
```

The backend runs on `http://localhost:3001`.

### 2. Configure Frontend

```bash
cd client
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000` in your browser.

## Scripts

### Server (`server/`)

- `npm run start:dev` — Run NestJS in watch mode
- `npm run build` — Build production bundle
- `npm run lint` — Run ESLint
- `npm run test` — Run Jest unit tests
- `npm run migration:run` — Apply TypeORM migrations
- `npm run migration:revert` — Revert the latest TypeORM migration

### Client (`client/`)

- `npm run dev` — Run Next.js dev server
- `npm run build` — Build Next.js production bundle
- `npm run lint` — Run ESLint

## Documentation

- [System Overview](docs/architecture/system_overview.md)
- [API Endpoints](docs/api/endpoints.md)
- [Database Schema](docs/database/schema.md)
