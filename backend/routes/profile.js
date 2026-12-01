const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();
const uploadDir = path.join(__dirname, '..', 'uploads', 'resumes');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => cb(null, `user_${req.user._id}_${Date.now()}_${file.originalname.replace(/\s+/g, '_')}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) cb(null, true);
    else cb(new Error('Only PDF resumes are allowed'));
  },
});

// Student uploads PDF resume (max 5MB)
router.post('/resume', protect, requireRole('student'), (req, res) => {
  upload.single('resume')(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    req.user.resumePath = req.file.path;
    req.user.resumeFilename = req.file.originalname;
    await req.user.save();
    res.json({ ok: true, filename: req.file.originalname, size: req.file.size });
  });
});

router.get('/resume', protect, (req, res) => {
  if (!req.user.resumeFilename) return res.json({ filename: null, url: null });
  const file = path.basename(req.user.resumePath || '');
  // In production the frontend is on Vercel, so a relative /uploads URL
  // would point at Vercel, not the API. If BACKEND_URL is set (the Render
  // URL), return an absolute URL; locally keep the relative URL (Vite proxy).
  const base = (process.env.BACKEND_URL || '').replace(/\/$/, '');
  res.json({ filename: req.user.resumeFilename, url: file ? `${base}/uploads/resumes/${file}` : null });
});

module.exports = router;
