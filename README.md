# 🗺️ SkillMap — Career Readiness & Skill Gap Analysis Platform

SkillMap is an enterprise-grade full-stack web application designed for college students and fresh graduates. It helps students identify the exact technical skills required for their desired career roles, assess their proficiency across 465 curated milestones, compute mathematical skill gaps against industry benchmarks, generate personalized step-by-step learning roadmaps, track real-time task progress, analyze real job descriptions, and evaluate resumes.

---

## 🏗️ Architecture & Project Structure

```
SkillMap/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                 # Database connection pool & transaction helper (SQLite & PostgreSQL)
│   │   │   └── env.js                # Environment configuration loader
│   │   ├── controllers/              # Thin request controllers
│   │   │   ├── authController.js
│   │   │   ├── studentController.js
│   │   │   ├── skillController.js
│   │   │   ├── skillGapController.js
│   │   │   ├── careerController.js
│   │   │   ├── roadmapController.js
│   │   │   ├── taskController.js
│   │   │   ├── verificationController.js
│   │   │   ├── jobController.js
│   │   │   ├── resumeController.js
│   │   │   ├── readinessController.js
│   │   │   ├── simulatorController.js
│   │   │   ├── projectController.js
│   │   │   ├── skillDecayController.js
│   │   │   └── dashboardController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js      # JWT verification & RBAC authorizeRoles
│   │   │   ├── errorMiddleware.js     # Centralized error handler & 404 handler
│   │   │   ├── rateLimitMiddleware.js # API & auth rate limiters
│   │   │   └── validationMiddleware.js# Request schema validator wrapper
│   │   ├── routes/                   # Modular Express routers
│   │   │   ├── authRoutes.js
│   │   │   ├── studentRoutes.js
│   │   │   ├── skillRoutes.js
│   │   │   ├── adminRoutes.js
│   │   │   ├── skillGapRoutes.js
│   │   │   ├── careerRoutes.js
│   │   │   ├── roadmapRoutes.js
│   │   │   ├── taskRoutes.js
│   │   │   ├── verificationRoutes.js
│   │   │   ├── jobRoutes.js
│   │   │   ├── resumeRoutes.js
│   │   │   ├── readinessRoutes.js
│   │   │   ├── simulatorRoutes.js
│   │   │   ├── projectRoutes.js
│   │   │   ├── skillDecayRoutes.js
│   │   │   ├── dashboardRoutes.js
│   │   │   └── index.js              # Master API router
│   │   ├── services/                 # Core domain business logic
│   │   │   ├── authService.js
│   │   │   ├── studentService.js
│   │   │   ├── skillService.js
│   │   │   ├── skillGapService.js
│   │   │   ├── careerService.js
│   │   │   ├── roadmapService.js
│   │   │   ├── taskService.js
│   │   │   ├── verificationService.js
│   │   │   ├── jobAnalysisService.js
│   │   │   ├── resumeAnalysisService.js
│   │   │   ├── readinessService.js
│   │   │   ├── simulatorService.js
│   │   │   ├── jobMatchingService.js
│   │   │   ├── projectService.js
│   │   │   ├── skillDecayService.js
│   │   │   └── dashboardService.js
│   │   ├── utils/
│   │   │   ├── apiResponse.js        # Standardized JSON response envelope
│   │   │   ├── normalizer.js         # Canonical skill naming & fuzzy matcher
│   │   │   └── tokenUtils.js         # JWT signing & decoding
│   │   ├── validators/               # Input validation functions
│   │   ├── app.js                    # Express app with Helmet, CORS, parser
│   │   └── server.js                 # Server listener with graceful shutdown
│   ├── migrations/
│   │   ├── 001_initial_schema.sql    # Complete Relational DDL schema
│   │   └── migrate.js                # Migration runner
│   ├── seeds/
│   │   └── seed.js                   # Realistic database seed runner
│   ├── tests/
│   │   └── runTests.js               # 48-scenario end-to-end automated test suite
│   ├── docs/
│   │   └── API_DOCUMENTATION.md      # Complete API Reference
│   ├── postman/
│   │   └── SkillMap_API.postman_collection.json # Ready-to-import collection
│   ├── .env.example
│   ├── .env
│   ├── package.json
│   └── README.md
├── Frontend/                         # Preserved visual styling and UI structure
│   ├── api.js                        # Integrated REST API client layer
│   ├── index.js                      # UI data connector & dynamic rendering
│   └── *.html / *.css                # Preserved frontend pages
└── README.md
```

---

## ⚡ Quick Start Guide

### 1. Installation
Navigate to the `Backend` directory:
```bash
cd Backend
npm install
```

### 2. Database Migration & Seeding
Initialize the database tables and seed industry data (75 skills, 465 curated milestones, job roles, and demo student profiles):
```bash
# Run migrations (creates tables & indexes)
npm run migrate

# Seed data (populates demo accounts with tasks, roadmaps, and skills)
npm run seed

# Or run both in one command:
npm run setup
```

### 3. Run the Automated Tests (48 Test Scenarios)
Verify 100% of the platform services, mathematical progress tracking, and security controls:
```bash
npm test
```

### 4. Start the Application
```bash
npm run dev
# or
npm start
```

Open your browser:
- 🌐 **Web Application**: [http://localhost:3000/](http://localhost:3000/)
- 🔌 **API Base**: [http://localhost:3000/api](http://localhost:3000/api)

---

## 🔑 Demo Accounts (Password: `Password123`)

On the login page ([http://localhost:3000/index.html](http://localhost:3000/index.html)), you can use the **1-Click Quick Demo Login** buttons:
- 👨‍💻 **Mohit R**: `mohit@skillmap.dev` (B.Tech 2nd Year CSE, Web Dev Path)
- 🚀 **Alex Rivera**: `student@skillmap.dev` (Final Year, Full Stack Developer Path)
- 📊 **Sarah Chen**: `sarah.data@skillmap.dev` (3rd Year, Data Science Path)

---

## 🎯 Key Capabilities & Formulas

### 1. Automatic Task-Based Progress Tracking
Every task toggle automatically recalculates progress in real time across the platform:
$$\text{Progress Percentage} = \left(\frac{\text{Number of Completed Tasks}}{\text{Total Number of Tasks}}\right) \times 100$$
- Works for both user to-do tasks and learning roadmap tasks.
- Updates dashboard progress ring, progress bars, and stats without page reload.
- Safe against zero-task division errors.
- Fully persisted in the database per authenticated user.

### 2. Milestone Checklist Skill Assessment
- Replaces manual proficiency input with interactive milestone checklists.
- 465 curated industry milestones covering all 75 skills.
- Level Tiers:
  - `0% – 49%`: Beginner
  - `50% – 79%`: Intermediate
  - `80% – 100%`: Advanced

### 3. Clean Single Logout
- Instant session invalidation in browser storage (`localStorage` and `sessionStorage`).
- Smooth toast feedback and immediate redirect to login.
- Unauthenticated users cannot access protected pages.
