# Smart Job Portal — MERN Stack

A complete full-stack job portal for college placement: students browse and apply to jobs, recruiters post jobs and shortlist applicants, admins manage users and jobs. Built with **MongoDB + Express + React + Node.js (MERN)**.

![Architecture](docs/architecture.png)

**Flow:** React Frontend → Node.js + Express API → MongoDB Database, with JWT Authentication, Resume Upload (multer) and Email Notifications (nodemailer). MongoDB feeds the Admin, Recruiter and Student dashboards.

## Features
- **3 roles, separate login/signup:** Student, Recruiter, Admin — JWT auth + role-based access on every endpoint and page
- **Job posting (Recruiter):** title, company, location, type (Full-time / Part-time / Internship / Remote / Hybrid), salary range, experience, skills, description, deadline; edit / close / delete
- **Job search with filters:** keyword, location, job type, salary min, skills, company + pagination
- **Resume upload (Student):** PDF only, max 5MB, stored in `backend/uploads/resumes/`, view/download from Profile
- **Application tracking (Student):** one application per job per student (unique index + API check), My Applications list with status
- **Recruiter dashboard:** my posted jobs, applications per job, total views/applicants, change status Applied → Shortlisted / Rejected (or back to Applied)
- **Admin dashboard:** total users/jobs/applications, all users, all jobs, deactivate user, delete job
- **Email notifications:** status change / new application triggers a notification. With SMTP configured it sends a real email (nodemailer); **without SMTP it logs to console and stores an in-app Notification** — so the feature is demonstrable without a mail server. No real email is claimed when SMTP is absent.

## Demo accounts (seeded on first run)
| Role | Email | Password |
|---|---|---|
| Student | student@portal.com | Student@123 |
| Recruiter | recruiter@portal.com | Recruiter@123 |
| Admin | admin@portal.com | Admin@123 |

Plus **8 seeded sample jobs** (clearly demo data) across Bengaluru, Remote, Gurugram, Pune, Mumbai, Hyderabad, Noida, Chennai.

## Deploy (free, permanent link)
Render (backend) + MongoDB Atlas (database) + Vercel (frontend) — step-by-step guide for a first-time deploy: **[docs/DEPLOY.md](docs/DEPLOY.md)**. `render.yaml` (Render Blueprint) and `frontend/vercel.json` are already in the repo.

## Run locally (no Docker)
Prerequisites: Node.js 20+, and MongoDB — either a local `mongod` or a free MongoDB Atlas cluster.

```bash
# 1. Backend
cd backend
cp .env.example .env        # set MONGODB_URI (local mongod or Atlas) + JWT_SECRET
npm install
npm start                   # http://localhost:5000  (seeds demo users + jobs on first run)

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173 (proxies /api to :5000)
```

## Run with Docker (recommended on a machine with Docker)
```bash
docker compose up --build
# Frontend http://localhost:5173, API http://localhost:5000, MongoDB on :27017
```

## API endpoints
| Method | Endpoint | Role |
|---|---|---|
| POST | /api/auth/register | public |
| POST | /api/auth/login | public |
| GET | /api/auth/me | any logged-in |
| GET | /api/auth/notifications | any logged-in |
| GET | /api/jobs?q=&location=&jobType=&salaryMin=&skills=&company=&page= | public |
| GET | /api/jobs/:id | public (increments views) |
| POST | /api/jobs | recruiter |
| PUT / POST /:id/close / DELETE | /api/jobs/:id | posting recruiter / admin |
| GET | /api/jobs/my | recruiter |
| POST | /api/applications | student (resume required) |
| GET | /api/applications/my | student |
| GET | /api/applications/recruiter | recruiter |
| GET | /api/applications/job/:jobId | posting recruiter / admin |
| PUT | /api/applications/:id/status | posting recruiter / admin |
| POST | /api/profile/resume | student (PDF, 5MB) |
| GET | /api/profile/resume | any logged-in |
| GET | /api/admin/stats, /api/admin/users, /api/admin/jobs | admin |
| PUT | /api/admin/users/:id/deactivate | admin |
| DELETE | /api/admin/jobs/:id | admin |

## DB schema (MongoDB / Mongoose)
- **User:** name, email (unique), password (bcrypt hash, `select:false`), role (student/recruiter/admin), company, isActive, resumePath, resumeFilename
- **Job:** title, company, location, jobType, salaryMin/Max, experience, skills (comma-separated), description, deadline, isActive, views, recruiter (ref User)
- **Application:** job (ref), student (ref), status (Applied/Shortlisted/Rejected), coverNote — **unique index {job, student}** prevents duplicate applies
- **Notification:** user (ref), title, message, isRead

## Tests
```bash
cd backend && npm test   # Jest + Supertest + MongoDB Memory Server — 6 tests, no local MongoDB needed
```

## Limitations (honest)
- Email is only really sent when `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS` are set in `backend/.env`; otherwise notifications are logged + stored in-app.
- Resume files are stored locally, not on S3 — fine for a placement demo, not for production scale.
- Seeded jobs are sample/demo data, not live listings.
- Change `JWT_SECRET` in production; never commit a real `.env`.
