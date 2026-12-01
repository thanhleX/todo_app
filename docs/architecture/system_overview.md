# System Architecture Overview

## Architecture
The application follows a **Client-Server** monorepo architecture.

### 1. Frontend (`client/`)
- **Framework:** Next.js 16 (App Router) + React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **State Management:** React Context (`AuthContext`, `ToastContext`) + React Hooks
- **Communication:** Axios with request/response interceptors (`sessionStorage` token storage and single-flight refresh token queue on `401`)

### 2. Backend (`server/`)
- **Framework:** NestJS 11
- **Language:** TypeScript
- **Authentication & Authorization:** Passport (`local` + `jwt`), `JwtAuthGuard`, `RolesGuard`, `@CurrentUser()`, rotating SHA-256 hashed Refresh Tokens
- **Security & Cross-Cutting:** `SecurityHeadersMiddleware`, `RateLimitGuard`, `AllExceptionsFilter`, global `ValidationPipe` (`whitelist`, `transform`), and `ClassSerializerInterceptor`
- **Database ORM:** TypeORM + Migrations (`src/database/data-source.ts`)
- **Database:** MySQL

## Data Flow
1. **Authentication:** Client authenticates via `/auth/login` or `/auth/register` and receives `access_token` (`15m`) + `refresh_token` (`7d`).
2. **Token Refresh:** On `401 Unauthorized`, Axios queues concurrent failed requests and performs a single `/auth/refresh` call to rotate tokens before retrying.
3. **Guards & Pipes:** NestJS checks `RateLimitGuard` (on auth routes), validates JWT & active account state (`JwtAuthGuard`), verifies role metadata (`RolesGuard`), and transforms/validates DTOs.
4. **Business Logic & Ownership:** `TodosService` enforces `todo.userId === user.id` and supports filtered/paginated QueryBuilder queries plus user stats.
5. **Serialization:** `ClassSerializerInterceptor` ensures `User.password` and `User.refreshTokenHash` are never exposed in responses.

## Directory Structure
```text
/
├── client/
│   └── src/
│       ├── app/         # Pages (/, /login, /register, /admin)
│       ├── components/  # UI components (Navbar, TodoList, TodoItem, AddTodo, Modals)
│       ├── context/     # AuthContext, ToastContext
│       ├── lib/         # Axios instance, refresh queue, API helpers
│       └── types/       # TypeScript interfaces
├── server/
│   ├── scripts/         # DB init & admin seed scripts
│   └── src/
│       ├── auth/        # Auth module, strategies, guards, decorators, specs
│       ├── common/      # Exception filter, rate-limit guard, security headers middleware
│       ├── database/    # TypeORM DataSource & migrations
│       ├── users/       # Users module, admin management, entity, specs
│       ├── todos/       # Todos module, enums, query DTOs, entity, specs
│       ├── app.module.ts
│       └── main.ts
└── docs/                # Project documentation
```
