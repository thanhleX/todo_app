# System Architecture Overview

## 🏗️ Architecture
The application follows a standard **Client-Server** architecture (Monorepo).

### 1. Frontend (Client)
- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** TailwindCSS
- **State Management:** React Hooks
- **Communication:** Axios (REST API)

### 2. Backend (Server)
- **Framework:** NestJS
- **Language:** TypeScript
- **Database ORM:** TypeORM
- **Database:** MySQL

## 🔌 Data Flow
1. **User Interaction:** User performs action on Client (e.g., Add Todo).
2. **API Request:** Client sends HTTP POST request to Server.
3. **Business Logic:** Server (Controller -> Service) processes request.
4. **Database Operation:** Service uses TypeORM Repository to save data to MySQL.
5. **Response:** Server returns JSON response to Client.
6. **UI Update:** Client updates state and UI (Toast notification).

## 📂 Directory Structure
```
/
├── client/          # Next.js Frontend
│   ├── src/
│   │   ├── app/     # Pages & Layout
│   │   ├── components/
│   │   ├── lib/     # API Helper
│   │   └── types/   # TypeScript Interfaces
├── server/          # NestJS Backend
│   ├── src/
│   │   ├── todos/   # Todos Module
│   │   ├── app.module.ts
│   │   └── main.ts
└── docs/            # Project Documentation
```
