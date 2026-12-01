# API Endpoints

**Base URL:** `http://localhost:3001`

## Authentication

### 1. Register
- **URL:** `/auth/register`
- **Method:** `POST` (Rate limited: 5 req/min)
- **Body:** `{ "email": "user@example.com", "password": "password123" }`
- **Success Response (`201 Created`):** Sanitized user object (no `password` or `refreshTokenHash`)
- **Error Responses:** `400 Bad Request`, `409 Conflict`, `429 Too Many Requests`

### 2. Login
- **URL:** `/auth/login`
- **Method:** `POST` (Rate limited: 10 req/min)
- **Body:** `{ "email": "user@example.com", "password": "password123" }`
- **Success Response (`201 Created`):** `{ "access_token": "...", "refresh_token": "..." }`
- **Error Responses:** `401 Unauthorized`, `403 Forbidden` (disabled account), `429 Too Many Requests`

### 3. Refresh Token
- **URL:** `/auth/refresh`
- **Method:** `POST` (Rate limited: 20 req/min)
- **Body:** `{ "refresh_token": "..." }`
- **Success Response (`201 Created`):** `{ "access_token": "...", "refresh_token": "..." }`

### 4. Logout
- **URL:** `/auth/logout`
- **Method:** `POST` (Protected: Bearer token)
- **Success Response (`201 Created`):** `{ "message": "Logged out successfully" }`

### 5. Get Profile
- **URL:** `/auth/profile`
- **Method:** `GET` (Protected: Bearer token)
- **Success Response (`200 OK`):** `{ "id": 1, "email": "user@example.com", "role": "user" }`

## Users Resource (Admin Only)
Requires `Authorization: Bearer <admin_token>` and `role === "admin"`.

### 1. List Users (Paginated)
- **URL:** `/users?search=&page=1&limit=10`
- **Method:** `GET`
- **Success Response (`200 OK`):** `{ "data": [...], "meta": { "total", "page", "limit", "totalPages" } }`

### 2. Admin Stats
- **URL:** `/users/stats`
- **Method:** `GET`
- **Success Response (`200 OK`):** `{ "totalUsers": 10, "activeUsers": 9, "totalTodos": 42, "completedTodos": 18 }`

### 3. Update User Status
- **URL:** `/users/:id/status`
- **Method:** `PATCH`
- **Body:** `{ "isActive": false }`
- **Notes:** Disabling a user revokes their refresh token; admins cannot disable themselves (`400 Bad Request`).

### 4. Update User Role
- **URL:** `/users/:id/role`
- **Method:** `PATCH`
- **Body:** `{ "role": "admin" | "user" }`
- **Notes:** Admins cannot change their own role (`400 Bad Request`).

## Todos Resource (Protected & User-Scoped)
All endpoints require `Authorization: Bearer <token>` and enforce `todo.userId === user.id`.

### 1. List Todos (Filtered & Paginated)
- **URL:** `/todos?search=&status=&priority=&sortBy=createdAt&sortOrder=DESC&page=1&limit=10`
- **Method:** `GET`
- **Success Response (`200 OK`):** `{ "data": [...], "meta": { "total", "page", "limit", "totalPages" } }`

### 2. Get Todo Stats
- **URL:** `/todos/stats`
- **Method:** `GET`
- **Success Response (`200 OK`):** `{ "total": 5, "todo": 2, "inProgress": 1, "done": 2, "overdue": 1 }`

### 3. Get Single Todo
- **URL:** `/todos/:id`
- **Method:** `GET`

### 4. Create Todo
- **URL:** `/todos`
- **Method:** `POST`
- **Body:** `{ "title": "Learn NestJS", "description": "...", "priority": "high", "status": "todo", "dueDate": "2026-12-10T23:59:59.000Z" }`

### 5. Update Todo
- **URL:** `/todos/:id`
- **Method:** `PATCH`
- **Body:** Any subset of `{ "title", "description", "status", "priority", "dueDate", "isCompleted" }`

### 6. Delete Todo
- **URL:** `/todos/:id`
- **Method:** `DELETE`
