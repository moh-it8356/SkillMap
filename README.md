<div align="center">
  <img src="assets/banner.svg" alt="SkillMap Animated Banner" width="100%" />

  <br />

  ![GitHub stars](https://img.shields.io/github/stars/moh-it8356/SkillMap?style=for-the-badge&color=0284c7)
  ![GitHub forks](https://img.shields.io/github/forks/moh-it8356/SkillMap?style=for-the-badge&color=4f46e5)
  ![License](https://img.shields.io/github/license/moh-it8356/SkillMap?style=for-the-badge&color=10b981)
  ![GitHub last commit](https://img.shields.io/github/last-commit/moh-it8356/SkillMap?style=for-the-badge&color=6366f1)

  ![JavaScript](https://img.shields.io/badge/JavaScript-80%25-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
  ![HTML5](https://img.shields.io/badge/HTML5-13%25-E34F26?style=flat-square&logo=html5&logoColor=white)
  ![CSS3](https://img.shields.io/badge/CSS3-7%25-1572B6?style=flat-square&logo=css3&logoColor=white)
  ![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)
</div>

---

### 🚀 Bridge the Gap Between Academic Learning and Industry Readiness

**SkillMap** is an enterprise-grade full-stack web application designed for college students and fresh graduates. It helps students identify the exact technical skills required for their target career roles, benchmark proficiency across **465 curated milestones**, compute mathematical skill gaps against industry benchmarks, generate personalized step-by-step learning roadmaps, analyze real job descriptions, and evaluate resumes.

> [!TIP]
> **One-Command Database & Demo Setup:** Run `npm run setup` inside `Backend/` to initialize all relational tables and seed **75 skills**, **465 milestones**, job roles, and 1-click demo student profiles automatically.

---

## 🧭 Quick Navigation

- [Why SkillMap?](#-why-skillmap)
- [Core Platform Capabilities](#-core-platform-capabilities)
- [Architecture & Project Structure](#-architecture--project-structure)
- [Quick Start Guide](#-quick-start-guide)
- [Demo Accounts](#-demo-accounts)
- [Mathematical Formulas & Tiers](#-mathematical-formulas--tiers)
- [Star History](#-star-history)

---

## 💡 Why SkillMap?

Students preparing for software engineering and data roles often struggle to translate broad job descriptions into actionable daily study plans. SkillMap turns career preparation into measurable progress:

- **Evidence-Based Skill Assessment:** Replaces subjective self-rating sliders with **465 concrete technical milestones** across **75 industry skills**.
- **Mathematical Gap Detection:** Compares current verified skill levels against role-specific industry benchmarks to highlight exact focus areas.
- **Real-Time Progress Synchronization:** Every completed roadmap or to-do task dynamically recalculates readiness scores, dashboard rings, and stats without page reloads.
- **JD & Resume Intelligence:** Evaluates resumes and parses real job descriptions using canonical skill normalization and fuzzy matching.
- **Production-Ready Backend:** Built with modular Express routers, JWT + RBAC authentication, rate limiting, SQLite/PostgreSQL support, and a **48-scenario automated test suite**.

---

## ✨ Core Platform Capabilities

| Module | Key Services | Functionality |
| :--- | :--- | :--- |
| **Skill & Milestone Engine** | `skillService.js`, `verificationService.js` | Tracks 75 technical skills and 465 interactive milestones with Beginner, Intermediate, and Advanced tiers |
| **Skill Gap & Readiness** | `skillGapService.js`, `readinessService.js` | Computes role-based skill deficits, readiness scores, and skill decay tracking (`skillDecayService.js`) |
| **Personalized Roadmaps** | `roadmapService.js`, `taskService.js` | Generates step-by-step learning paths and syncs real-time task completion percentages |
| **JD & Resume Analyzer** | `jobAnalysisService.js`, `resumeAnalysisService.js` | Extracts required skills from job descriptions, matches roles (`jobMatchingService.js`), and scores resumes |
| **Career Simulator** | `simulatorService.js`, `careerService.js` | Models career trajectories, role transitions, and project recommendations (`projectService.js`) |
| **Security & Testing** | `authMiddleware.js`, `runTests.js` | JWT auth, role-based access control, rate limiting, and 48 end-to-end automated test scenarios |

---

## 🏗️ Architecture & Project Structure

<details>
<summary><strong>Click to expand full directory tree</strong></summary>

```text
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
