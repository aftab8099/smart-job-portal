const express = require('express');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

async function withCount(job) {
  const o = job.toObject();
  o.applicationsCount = await Application.countDocuments({ job: job._id });
  return o;
}

// GET /api/jobs?q=&location=&jobType=&salaryMin=&skills=&company=&page=&limit=
router.get('/', async (req, res) => {
  try {
    const { q, location, jobType, salaryMin, skills, company, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true };
    if (q) filter.$or = [{ title: new RegExp(q, 'i') }, { description: new RegExp(q, 'i') }, { company: new RegExp(q, 'i') }];
    if (location) filter.location = new RegExp(location, 'i');
    if (jobType) filter.jobType = jobType;
    if (company) filter.company = new RegExp(company, 'i');
    if (salaryMin) filter.salaryMax = { $gte: Number(salaryMin) };
    if (skills) filter.skills = new RegExp(skills.split(',').map((s) => s.trim()).join('|'), 'i');
    const jobs = await Job.find(filter).sort({ createdAt: -1 }).skip((Number(page) - 1) * Number(limit)).limit(Number(limit));
    const total = await Job.countDocuments(filter);
    res.json({ jobs: await Promise.all(jobs.map(withCount)), total, page: Number(page) });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/my', protect, requireRole('recruiter', 'admin'), async (req, res) => {
  const jobs = await Job.find({ recruiter: req.user._id }).sort({ createdAt: -1 });
  res.json(await Promise.all(jobs.map(withCount)));
});

router.get('/:id', async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  job.views += 1; await job.save();
  res.json(await withCount(job));
});

router.post('/', protect, requireRole('recruiter'), async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, recruiter: req.user._id });
    res.status(201).json(await withCount(job));
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.put('/:id', protect, async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (req.user.role !== 'admin' && String(job.recruiter) !== String(req.user._id)) return res.status(403).json({ message: 'Only the posting recruiter can edit this job' });
  Object.assign(job, req.body); await job.save();
  res.json(await withCount(job));
});

router.post('/:id/close', protect, async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (req.user.role !== 'admin' && String(job.recruiter) !== String(req.user._id)) return res.status(403).json({ message: 'Only the posting recruiter can close this job' });
  job.isActive = false; await job.save();
  res.json({ ok: true, isActive: false });
});

router.delete('/:id', protect, async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (req.user.role !== 'admin' && String(job.recruiter) !== String(req.user._id)) return res.status(403).json({ message: 'Only the posting recruiter can delete this job' });
  await Application.deleteMany({ job: job._id });
  await job.deleteOne();
  res.json({ ok: true });
});

module.exports = router;
