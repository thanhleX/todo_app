# Database Schema

## 📝 Overview
The application uses a **MySQL** database with tables for managing Users and Todos.

## 📊 Tables

### `users`
Stores user account information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | int | Primary Key, Auto-increment | Unique identifier |
| `email` | varchar | Unique, Not Null | User's email address |
| `password` | varchar | Not Null | Hashed password (BCrypt) |
| `created_at` | datetime | Default: CURRENT_TIMESTAMP | Creation timestamp |
| `updated_at` | datetime | Default: CURRENT_TIMESTAMP | Last update timestamp |

### `todos`
Stores individual task items linked to a user.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | int | Primary Key, Auto-increment | Unique identifier |
| `title` | varchar | Not Null | Task description |
| `is_completed` | boolean | Default: 0 | Completion status |
| `user_id` | int | Foreign Key -> users.id | Owner of the todo |
| `created_at` | datetime | Default: CURRENT_TIMESTAMP | Creation timestamp |
| `updated_at` | datetime | Default: CURRENT_TIMESTAMP | Last update timestamp |

## 🔗 Relationships
- **Users 1:N Todos**: One user can have multiple todos. Each todo belongs to one user.
