# System Architecture

```mermaid
flowchart LR
  Student["Student Browser"]

  subgraph Frontend["React + Vite + Tailwind"]
    AuthUI["Auth"]
    ProfileUI["Profile + Resume"]
    RunnerUI["Assessment Runner"]
    ProctorUI["Behavioral Proctoring"]
    DashUI["Dashboard / Passport / Jobs"]
  end

  subgraph Backend["Node.js + Express"]
    AuthAPI["Auth API"]
    ProfileAPI["Profile API"]
    SessionAPI["Session API"]
    ScoreAPI["Score Engine"]
    PassportAPI["Skill Passport"]
    RecAPI["Recommendation Bridge"]
    AnalyticsAPI["Analytics"]
  end

  subgraph AI["FastAPI AI Service"]
    CAT["Lightweight CAT"]
    Face["Face Detection"]
    Ranker["Role Ranking"]
  end

  subgraph Storage["Storage"]
    MySQL["MySQL + Prisma"]
    Cloudinary["Cloudinary"]
  end

  Student --> Frontend
  Frontend --> Backend
  Backend --> MySQL
  ProfileUI --> Cloudinary
  SessionAPI --> CAT
  SessionAPI --> Face
  RecAPI --> Ranker
```

The backend is the source of truth. The AI service provides decisions and analysis, while the backend persists sessions, responses, proctoring events, scores, passports, recommendations, and analytics.
