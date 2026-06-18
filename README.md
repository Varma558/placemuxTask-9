# PlaceMux Student Assessment Platform

Production-oriented MVP for the PlaceMux student journey:

Register -> Login -> Complete profile -> Upload resume -> Start adaptive assessment -> Proctoring -> Verified score -> Skill passport -> Job recommendations -> Dashboard analytics.

## Monorepo

- `frontend/` React, Vite, Tailwind CSS, React Router, Axios, React Hook Form
- `backend/` Node.js, Express, Prisma, MySQL, JWT, bcrypt, Cloudinary-ready uploads
- `ai-service/` Python, FastAPI, lightweight CAT, proctoring, rule-based recommendations
- `docs/` API and implementation notes
- `database/` seed/reference SQL

## Quick Start

Copy env files:

```bash
cp backend/.env.example backend/.env
cp ai-service/.env.example ai-service/.env
cp frontend/.env.example frontend/.env
```

Install and run each service:

```bash
cd backend && npm install && npx prisma migrate dev && npm run seed && npm run dev
cd frontend && npm install && npm run dev
cd ai-service && pip install -r requirements.txt && uvicorn app:app --reload --port 8001
```

Default service ports:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- AI service: `http://localhost:8001`

## Architecture Notes

The business reference PDF describes a seven-day foundation sprint and a full student journey. The technical architecture in the prompt takes precedence where conflicts occur, so this build uses MySQL instead of the PDF's PostgreSQL reference.

The MVP keeps services modular and deployable:

- Backend owns authentication, persistence, score integrity, passport generation, dashboard metrics, analytics events, and AI-service integration.
- AI service owns adaptive item selection, proctoring frame analysis, and recommendation ranking.
- Frontend preserves the student journey with protected routing, assessment autosave, behavioral proctoring events, and dashboard views.
