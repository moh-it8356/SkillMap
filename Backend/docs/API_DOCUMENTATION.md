# SkillMap API Documentation & Architecture Reference

The **SkillMap API** is a modular RESTful backend powering student skill assessment, gap analysis, dynamic learning roadmaps, real-time progress tracking, and career readiness.

**Base URL**: `http://localhost:3000/api`
**Authentication**: Bearer Token via HTTP Header: `Authorization: Bearer <jwt-token>`

---

## 1. Authentication & Profile APIs (`/api/auth`)

### `POST /api/auth/register`
Creates a student account.
- **Body**:
  ```json
  {
    "email": "student@skillmap.dev",
    "password": "Password123",
    "name": "Alex Rivera",
    "college": "MIT Institute of Technology",
    "year": "4th Year",
    "branch": "CSE"
  }
  ```
- **Response**: `201 Created`
  ```json
  {
    "success": true,
    "data": {
      "user": { "id": 1, "name": "Alex Rivera", "email": "student@skillmap.dev", "role": "student" },
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
    }
  }
  ```

### `POST /api/auth/login`
Authenticates user and issues JWT.
- **Body**: `{ "email": "student@skillmap.dev", "password": "Password123" }`
- **Response**: `200 OK` with user profile and token.

### `GET /api/auth/me`
Retrieves authenticated user profile. Requires JWT.

### `PUT /api/auth/profile`
Updates student name, college, year, branch, and bio.

### `PUT /api/auth/password`
Changes student password. Validates current password before hashing new password.

### `POST /api/auth/logout`
Terminates session. Client clears stored JWT.

---

## 2. Technical Skills & Milestone Checklist (`/api/skills`)

### `GET /api/skills/catalog`
Returns master technical skill catalogue (75 curated industry skills across Web, Backend, Cloud, Data/AI, Mobile, Soft Skills).

### `GET /api/skills/user`
Returns current student's assessed skills with proficiency levels.

### `POST /api/skills/user`
Adds or updates a skill rating directly (level 0–100).

### `DELETE /api/skills/user/:id`
Removes a skill from student's profile.

### `GET /api/skills/:skillId/checklist`
Returns curated milestone checklist items for a skill with current student completion status.
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "skill": { "id": 1, "name": "JavaScript", "category": "Web Dev" },
      "checklist": [
        { "id": 10, "title": "Variables, Scopes & Closures", "tier": "beginner", "completed": true },
        { "id": 11, "title": "Asynchronous JS (Promises, async/await)", "tier": "intermediate", "completed": false }
      ],
      "summary": { "total": 8, "completed": 4, "proficiency": 50, "level": "Intermediate" }
    }
  }
  ```

### `PUT /api/skills/:skillId/checklist`
Saves updated checklist item IDs, recalculates proficiency dynamically:
$$\text{Proficiency} = \text{Math.round}\left(\frac{\text{completed}}{\text{total}} \times 100\right)$$
- **Tiers**:
  - `0% – 49%`: Beginner
  - `50% – 79%`: Intermediate
  - `80% – 100%`: Advanced

---

## 3. Real-Time Task-Based Progress Tracking (`/api/tasks`)

### `GET /api/tasks`
Lists student tasks. Supports query filter: `?filter=all|completed|pending|today`.
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "tasks": [ ... ],
      "stats": {
        "totalTasks": 16,
        "completedTasks": 6,
        "remainingTasks": 10,
        "overallProgress": 38
      }
    }
  }
  ```

### `POST /api/tasks`
Creates a learning task.
- **Body**: `{ "name": "Review React 19 Actions", "due": "today", "priority": "high" }`

### `PATCH /api/tasks/:id/toggle`
Toggles task completion (`0 <-> 1`), records `completed_at` timestamp, and automatically recalculates overall progress across the platform:
$$\text{Progress Percentage} = \left(\frac{\text{Completed Tasks}}{\text{Total Tasks}}\right) \times 100$$

### `DELETE /api/tasks/:id`
Deletes task and recalculates total and remaining counts.

---

## 4. Job Roles & Skill Gap Analysis (`/api/career`, `/api/skill-gap`)

### `GET /api/career/roles`
Returns all industry job roles with required skill profiles and importance weights.

### `GET /api/skill-gap/:jobRoleId`
Computes mathematical skill gap between student's assessed skills and target role requirements:
- Missing skills
- In-progress skills
- Met skills
- Weighted readiness score (0–100%)

---

## 5. Learning Roadmaps (`/api/roadmap`)

### `GET /api/roadmap`
Retrieves student's active roadmap, phase breakdowns, and milestone tasks.

### `POST /api/roadmap/generate`
Generates personalized multi-phase roadmap for selected job role.
- **Body**: `{ "jobRoleId": 1 }`

### `PATCH /api/roadmap/tasks/:id`
Updates roadmap task status (`pending`, `active`, `done`). Recalculates roadmap progress percentage automatically.

---

## 6. Dashboard & Consolidated Analytics (`/api/dashboard`)

### `GET /api/dashboard`
Returns single-payload dashboard metrics:
- `stats.skillsTracked`: Number of skills assessed
- `stats.tasksCompleted`: Total completed tasks (User To-Do + Roadmap)
- `stats.totalTasks`: Total tasks
- `stats.remainingTasks`: Remaining tasks
- `stats.overallProgress`: Live percentage $\frac{\text{Completed}}{\text{Total}} \times 100$
- `stats.dayStreak`: Consecutive active study days
- `topSkills`: Top 6 assessed skills
- `todayTasks`: Tasks due today
- `recentActivity`: 5 latest completed actions
- `roadmap`: Active roadmap summary

---

## 7. Career Simulator, Readiness & Resumes

- **`GET /api/readiness`**: Composite job readiness report (60% Skill gap + 40% Roadmap).
- **`GET /api/simulator?hoursPerWeek=20`**: Projects time to job-ready and compensation benchmarks.
- **`POST /api/jobs/analyze-jd`**: Extracts tech keywords from job description text and computes match percentage.
- **`POST /api/resume/upload`**: Uploads and parses student resume PDF/DOCX.
- **`GET /api/jobs/matched`**: Returns curated opportunities ranked by skill overlap.
- **`GET /api/projects/recommendations`**: Recommends capstone projects covering in-progress skill gaps.
- **`GET /api/skill-decay`**: Estimates skill retention and decay over time.
