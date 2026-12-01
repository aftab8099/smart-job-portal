const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
// CORS: if FRONTEND_URL is set (e.g. the Vercel URL in production),
// only allow that origin. Otherwise (local dev) allow all origins.
const FRONTEND_URL = (process.env.FRONTEND_URL || '').replace(/\/$/, '');
app.use(cors(FRONTEND_URL ? { origin: FRONTEND_URL } : undefined));
app.use(express.json());
fs.mkdirSync(path.join(__dirname, 'uploads', 'resumes'), { recursive: true });
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/jobs', require('./routes/jobs'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/profile', require('./routes/profile'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'smart-job-portal' }));
app.get('/', (req, res) => res.json({ message: 'Smart Job Portal API (MERN) — React frontend calls /api/*' }));

module.exports = app;
