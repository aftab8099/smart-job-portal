# Smart Job Portal — Interview Q&A (10 questions)

Use these in placement interviews. Every answer refers to code actually in this project — do not claim anything else.

## 1. Walk me through the architecture.
React (Vite + Tailwind) calls a Node.js + Express REST API, which talks to MongoDB via Mongoose. The API also owns JWT auth, multer resume uploads and nodemailer email. See `docs/architecture.png`: Frontend → Express API → MongoDB / JWT / Resume Upload / Email, and MongoDB feeds the three dashboards (Admin, Recruiter, Student).

## 2. How does JWT authentication work here?
On login/register the server signs a JWT with `{id, role}` using `JWT_SECRET` (`routes/auth.js`, `jsonwebtoken`). The frontend stores the token in `localStorage` and sends `Authorization: Bearer <token>` on every call (`src/api.js`). The `protect` middleware (`middleware/auth.js`) verifies the token, loads the user from MongoDB, and rejects deactivated accounts.

## 3. How is role-based access enforced?
Two layers: backend `requireRole('recruiter')` / `requireRole('admin')` middleware on routes, plus ownership checks (e.g. only the recruiter who posted a job can edit it or change its applications' status). Frontend `Guard` in `src/App.jsx` also hides pages by role — but the backend check is the real security; the frontend is only UX.

## 4. How do you prevent a student applying twice to the same job?
Both layers: the API checks for an existing application before creating one, and the `Application` schema has a unique compound index `{job, student}` (`models/Application.js`), so even a race condition fails at the database with error code 11000, which the route maps to a 400 "already applied".

## 5. How does job search/filtering work?
`GET /api/jobs` builds a Mongoose filter from query params: keyword searches title/description/company with case-insensitive regex, location/company/skills use regex, `jobType` is an exact match, `salaryMin` filters `salaryMax >= salaryMin`. Results are sorted newest-first with `skip/limit` pagination (`routes/jobs.js`).

## 6. How does the application status flow work?
`status` is an enum: `Applied | Shortlisted | Rejected` (`models/Application.js`). Only the posting recruiter (or admin) can change it via `PUT /api/applications/:id/status`. Changing it triggers `notifyUser()` — an in-app Notification document is always created, and a real email is attempted only if SMTP is configured.

## 7. How does resume upload work, and what are the safeguards?
`POST /api/profile/resume` uses multer with disk storage under `backend/uploads/resumes/`. The file filter accepts PDF only, `limits.fileSize` is 5MB, and the filename is prefixed with the user id + timestamp so one user cannot overwrite another's file. Students must have a resume uploaded before they can apply — the apply route returns 400 otherwise.

## 8. Why MongoDB / Mongoose instead of SQL here?
Jobs, applications and notifications are document-shaped and the schema evolves fast in a college project; Mongoose gives validation, refs (`populate`-style lookups via `findById`) and unique indexes without migrations. Trade-off I can state honestly: for heavy reporting/joins, SQL would be better — here reads are mostly by `job` or `student` id, which MongoDB indexes handle well.

## 9. How do email notifications work when there is no SMTP server?
`utils/email.js`: if `SMTP_HOST` is empty, it logs `[EMAIL-LOG]` to the console and still creates the Notification document, so the student sees it in My Applications → Notifications. If SMTP is set, nodemailer sends a real email. I never claim a real email was sent when SMTP is absent — the README says this explicitly.

## 10. How did you test it?
`backend/tests/portal.test.js` — 6 Jest + Supertest tests against MongoDB Memory Server (no local MongoDB needed): register/login, seeded jobs + filters, recruiter-only job posting (student gets 403), duplicate-application prevention, status-change permission + notification, admin stats (student gets 403). Run with `cd backend && npm test`.
