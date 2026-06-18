# ER Diagram

```mermaid
erDiagram
  USERS ||--o| STUDENT_PROFILES : has
  USERS ||--o{ ASSESSMENT_SESSIONS : starts
  USERS ||--o{ SCORES : receives
  USERS ||--o{ SKILL_PASSPORTS : owns
  USERS ||--o{ RECOMMENDATIONS : gets
  USERS ||--o{ ANALYTICS_EVENTS : triggers
  ASSESSMENTS ||--o{ QUESTIONS : contains
  ASSESSMENTS ||--o{ ASSESSMENT_SESSIONS : used_in
  ASSESSMENT_SESSIONS ||--o{ RESPONSES : records
  ASSESSMENT_SESSIONS ||--o| SCORES : produces
  ASSESSMENT_SESSIONS ||--o{ PROCTORING_EVENTS : has
  QUESTIONS ||--o{ RESPONSES : answered_by
  JOB_ROLES ||--o{ RECOMMENDATIONS : recommended_as
```
