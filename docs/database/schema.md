# Database Schema

## 📝 Overview
The application uses a **MySQL** database with a single main table for managing Todos.

## 📊 Tables

### `todos`
Stores individual task items.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | int | Primary Key, Auto-increment | Unique identifier |
| `title` | varchar | Not Null | Task description |
| `is_completed` | boolean | Default: 0 | Completion status |
| `created_at` | datetime | Default: CURRENT_TIMESTAMP | Creation timestamp |
| `updated_at` | datetime | Default: CURRENT_TIMESTAMP | Last update timestamp |

## 🔗 Relationships
- No complex relationships in MVP.
- Future: `users` table with 1:N relationship to `todos`.
