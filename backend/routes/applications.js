const express = require('express');
const Job = require('../models/Job');
const Application = require('../models/Application');
const User = require('../models/User');
const { protect, requireRole } = require('../middleware/auth');
const { notifyUser } = require('../utils/email');

const router = express.Router();
const VALID = ['Applied', 'Shortlisted', 'Rejected'];

async function shape(app) {
  const o = app.toObject();
  const job = await Job.findById(app.job);
  const student = await User.findById(app.student);
  o.jobTitle = job ? job.title : null; o.jobCompany = job ? job.company : null;
  o.studentName = student ? student.name : null; o.studentEmail = student ? student.email : null;
  return o;
}

// Student applies — one application per job, resume required
router.post('/', protect, requireRole('student'), async (req, res) => {
  try {
    const { jobId, coverNote } = req.body;
    const job = await Job.findOne({ _id: jobId, isActive: true });
    if (!job) return res.status(404).json({ message: 'Job not found or closed' });
    if (!req.user.resumeFilename) return res.status(400).json({ message: 'Upload your resume on your Profile page before applying' });
    if (await Application.findOne({ job: jobId, student: req.user._id })) return res.status(400).json({ message: 'You have already applied to this job' });
    const app = await Application.create({ job: jobId, student: req.user._id, coverNote: coverNote || '' });
    const recruiter = await User.findById(job.recruiter);
    if (recruiter) await notifyUser(recruiter._id, recruiter.email, 'New application', `${req.user.name} applied for ${job.title} at ${job.company}.`);
    res.status(201).json(await shape(app));
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ message: 'You have already applied to this job' });
    res.status(500).json({ message: e.message });
  }
});

router.get('/my', protect, requireRole('student'), async (req, res) => {
  const apps = await Application.find({ student: req.user._id }).sort({ createdAt: -1 });
  res.json(await Promise.all(apps.map(shape)));
});

router.get('/recruiter', protect, requireRole('recruiter', 'admin'), async (req, res) => {
  const jobs = await Job.find({ recruiter: req.user._id }).select('_id');
  const apps = await Application.find({ job: { $in: jobs.map((j) => j._id) } }).sort({ createdAt: -1 });
  res.json(await Promise.all(apps.map(shape)));
});

router.get('/job/:jobId', protect, async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (req.user.role !== 'admin' && String(job.recruiter) !== String(req.user._id)) return res.status(403).json({ message: 'Only the posting recruiter can view applications' });
  const apps = await Application.find({ job: job._id }).sort({ createdAt: -1 });
  res.json(await Promise.all(apps.map(shape)));
});

// Status change: Applied -> Shortlisted / Rejected (or back to Applied)
router.put('/:id/status', protect, async (req, res) => {
  const { status } = req.body;
  if (!VALID.includes(status)) return res.status(400).json({ message: 'Status must be Applied, Shortlisted or Rejected' });
  const app = await Application.findById(req.params.id);
  if (!app) return res.status(404).json({ message: 'Application not found' });
  const job = await Job.findById(app.job);
  if (req.user.role !== 'admin' && (!job || String(job.recruiter) !== String(req.user._id))) return res.status(403).json({ message: 'Only the posting recruiter can change this status' });
  app.status = status; await app.save();
  const student = await User.findById(app.student);
  if (student) await notifyUser(student._id, student.email, `Application ${status}`, `Your application for ${job.title} at ${job.company} is now: ${status}.`);
  res.json(await shape(app));
});

module.exports = router;
