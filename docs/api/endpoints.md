# API Endpoints

**Base URL:** `http://localhost:3001`

## 📝 Todos Resource

### 1. Get All Todos
Fetch list of all tasks.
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
Update task details (title or status).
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
