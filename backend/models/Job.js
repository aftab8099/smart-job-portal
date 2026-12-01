const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  jobType: { type: String, enum: ['Full-time', 'Part-time', 'Internship', 'Remote', 'Hybrid'], default: 'Full-time' },
  salaryMin: { type: Number },
  salaryMax: { type: Number },
  experience: { type: String, default: '' },
  skills: { type: String, default: '' }, // comma-separated, e.g. "Python, SQL, React"
  description: { type: String, required: true },
  deadline: { type: Date },
  isActive: { type: Boolean, default: true },
  views: { type: Number, default: 0 },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
