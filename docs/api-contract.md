# PlaceMux API Contract

Base URL: `/api`

## Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`

## Profile

- `GET /profile/me`
- `PUT /profile/me`
- `POST /profile/resume`

## Assessment

- `GET /assessment`
- `GET /assessment/:id`
- `POST /assessment` admin
- `PUT /assessment/:id` admin
- `DELETE /assessment/:id` admin
- `POST /assessment/:id/questions` admin
- `PUT /assessment/questions/:id` admin
- `DELETE /assessment/questions/:id` admin

## Session

- `POST /session/start`
- `GET /session/:sessionId`
- `GET /session/:sessionId/next-question`
- `POST /session/:sessionId/answer`
- `POST /session/:sessionId/autosave`
- `POST /session/:sessionId/proctoring-event`
- `POST /session/:sessionId/proctoring-frame`
- `POST /session/:sessionId/submit`

## Student Value

- `GET /score/me`
- `GET /score/session/:sessionId`
- `GET /passport/me`
- `GET /recommendation/me`
- `POST /recommendation/generate`
- `GET /dashboard/me`
- `POST /analytics/event`
- `GET /analytics/me`

## AI Service

- `POST /adaptive/next-item`
- `POST /proctoring/analyze`
- `POST /recommendation/rank`
