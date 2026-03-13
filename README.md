# Chinese Chess MVP

React frontend and Spring Boot backend for a Chinese chess application.

## MVP scope

- Player vs Player
- Player vs CPU
- User registration and login
- Match result persistence
- Records leaderboard/history

## Monorepo structure

- `frontend`: React + TypeScript + Vite client
- `backend`: Spring Boot API
- `docs`: architecture and implementation notes

## Run locally

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
mvn spring-boot:run
```

## Implementation order

1. Frontend MVP shell
2. Frontend game flow
3. Backend auth/game/result APIs
4. Frontend-backend integration
