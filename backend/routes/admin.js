const express = require('express');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(protect, requireRole('admin'));

router.get('/stats', async (req, res) => {
  res.json({
    totalUsers: await User.countDocuments(),
    totalStudents: await User.countDocuments({ role: 'student' }),
    totalRecruiters: await User.countDocuments({ role: 'recruiter' }),
    totalJobs: await Job.countDocuments(),
    activeJobs: await Job.countDocuments({ isActive: true }),
    totalApplications: await Application.countDocuments(),
    shortlisted: await Application.countDocuments({ status: 'Shortlisted' }),
  });
});

router.get('/users', async (req, res) => {
  res.json(await User.find().sort({ createdAt: -1 }));
});

router.put('/users/:id/deactivate', async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ message: 'User not found' });
  if (String(target._id) === String(req.user._id)) return res.status(400).json({ message: 'You cannot deactivate yourself' });
  target.isActive = !target.isActive; await target.save();
  res.json({ ok: true, isActive: target.isActive });
});

router.get('/jobs', async (req, res) => {
  const jobs = await Job.find().sort({ createdAt: -1 });
  const out = [];
  for (const j of jobs) { const o = j.toObject(); o.applicationsCount = await Application.countDocuments({ job: j._id }); out.push(o); }
  res.json(out);
});

router.delete('/jobs/:id', async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  await Application.deleteMany({ job: job._id });
  await job.deleteOne();
  res.json({ ok: true });
});

module.exports = router;
