# Architecture

## Overview

This MVP uses a monorepo with a decoupled SPA frontend and REST backend.

```text
frontend (React SPA)
  -> auth, dashboard, game, records UI
  -> fetch wrapper / mock-ready state
  -> local component state for MVP

backend (Spring Boot API)
  -> auth module
  -> game module
  -> result module
  -> user module
  -> in-memory persistence first, DB later
```

## Frontend

- Stack: React 18, TypeScript, Vite
- Routing:
  - `/login`
  - `/register`
  - `/dashboard`
  - `/play/pvp`
  - `/play/cpu`
  - `/records`
- State:
  - `AppContext` for auth state and mock data
  - feature-local state for game screen
- Styling:
  - custom CSS with theme tokens

## Backend

- Stack: Java 17, Spring Boot 3, Maven
- Modules:
  - `auth`: registration/login request handling
  - `user`: profile and player summary
  - `game`: game session creation and result submission
  - `result`: records query
- Persistence:
  - MVP uses in-memory repositories
  - next step swaps repositories for JPA + MySQL/PostgreSQL

## API sketch

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/users/me`
- `GET /api/results`
- `POST /api/games`
- `POST /api/games/{id}/finish`

## Next phase

- Replace mock frontend store with backend integration
- Add real Xiangqi move validation and AI engine
- Add JWT authentication and database persistence
