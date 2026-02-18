# API Endpoints

**Base URL:** `http://localhost:3001`

## 🔐 Authentication

### 1. Register
Register a new user.
- **URL:** `/auth/register`
- **Method:** `POST`
- **Body:**
  ```json
  { "email": "user@example.com", "password": "password123" }
  ```
- **Success Response:**
  - **Code:** 201 Created
  - **Content:** `{ "id": 1, "email": "user@example.com", ... }`

### 2. Login
Login to receive access token.
- **URL:** `/auth/login`
- **Method:** `POST`
- **Body:**
  ```json
  { "email": "user@example.com", "password": "password123" }
  ```
- **Success Response:**
  - **Code:** 201 Created
  - **Content:** `{ "access_token": "eyJhbGci..." }`

### 3. Get Profile
Get current user info.
- **URL:** `/auth/profile`
- **Method:** `GET`
- **Headers:** `Authorization: Bearer <token>`
- **Success Response:**
  - **Code:** 200 OK
  - **Content:** `{ "userId": 1, "email": "user@example.com" }`

## 📝 Todos Resource (Protected)
**Note:** All Todo endpoints require `Authorization: Bearer <token>` header.

### 1. Get All Todos
Fetch list of tasks for the logged-in user.
- **URL:** `/todos`
- **Method:** `GET`
- **Success Response:**
  - **Code:** 200
  - **Content:** `[{"id": 1, "title": "Buy milk", "isCompleted": false, ...}]`

### 2. Create Todo
Add a new task.
- **URL:** `/todos`
- **Method:** `POST`
- **Body:**
  ```json
  { "title": "Learn NestJS" }
  ```
- **Success Response:**
  - **Code:** 201 Created
  - **Content:** `{"id": 2, "title": "Learn NestJS", ...}`

### 3. Update Todo
Update task details.
- **URL:** `/todos/:id`
- **Method:** `PATCH`
- **Body:**
  ```json
  { "isCompleted": true }
  ```
- **Success Response:**
  - **Code:** 200 OK

### 4. Delete Todo
Remove a task.
- **URL:** `/todos/:id`
- **Method:** `DELETE`
- **Success Response:**
  - **Code:** 200 OK
