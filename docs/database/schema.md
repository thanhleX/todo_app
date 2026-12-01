# Database Schema

## Overview
The application uses a **MySQL** database managed via TypeORM entities and migrations (`server/src/database/migrations/`).

## Tables

### `users`
Stores user account information, role assignment, account status, and refresh token digest.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | int | Primary Key, Auto-increment | Unique identifier |
| `email` | varchar(255) | Unique, Not Null | Normalized (lowercase) user email |
| `password` | varchar(255) | Not Null, `select: false` | BCrypt hashed password |
| `role` | enum(`'user'`, `'admin'`) | Not Null, Default: `'user'` | Authorization role |
| `is_active` | tinyint / boolean | Not Null, Default: `true` | Whether account is active |
| `refresh_token_hash` | varchar(255) | Nullable, `select: false` | SHA-256 digest of active refresh token |
| `created_at` | datetime | Default: CURRENT_TIMESTAMP | Creation timestamp |
| `updated_at` | datetime | Default: CURRENT_TIMESTAMP | Last update timestamp |

### `todos`
Stores individual task items owned by a user.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | int | Primary Key, Auto-increment | Unique identifier |
| `title` | varchar(255) | Not Null | Task title |
| `description` | text | Nullable | Optional task details |
| `status` | enum(`'todo'`, `'in_progress'`, `'done'`) | Not Null, Default: `'todo'` | Workflow status |
| `priority` | enum(`'low'`, `'medium'`, `'high'`) | Not Null, Default: `'medium'` | Task priority |
| `due_date` | datetime | Nullable | Optional due date |
| `is_completed` | boolean | Not Null, Default: `false` | Completion flag synced with `status` |
| `user_id` | int | Foreign Key -> `users.id` (`ON DELETE CASCADE`) | Owner of the todo |
| `created_at` | datetime | Default: CURRENT_TIMESTAMP | Creation timestamp |
| `updated_at` | datetime | Default: CURRENT_TIMESTAMP | Last update timestamp |

## Indexes & Relationships
- **Users 1:N Todos**: One user can have multiple todos (`todos.user_id` -> `users.id`, `ON DELETE CASCADE`).
- **Composite Indexes on `todos`**: `(user_id, status)` and `(user_id, created_at)` for fast user-scoped filtering and sorting.
