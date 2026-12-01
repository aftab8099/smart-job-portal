const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Job = require('../models/Job');

const SAMPLE_JOBS = [
  { title: 'Junior Data Engineer', company: 'TechNova Solutions', location: 'Bengaluru', jobType: 'Full-time', salaryMin: 500000, salaryMax: 800000, experience: '0-1 years', skills: 'Python, SQL, PostgreSQL, ETL', description: 'Build and maintain ETL pipelines, write SQL queries, work with PostgreSQL and Airflow. Freshers with Python + SQL are welcome.' },
  { title: 'Full Stack Developer', company: 'CloudWorks India', location: 'Remote', jobType: 'Remote', salaryMin: 600000, salaryMax: 1000000, experience: '0-2 years', skills: 'React, Node.js, Express, MongoDB', description: 'Build full-stack features with React frontend and Node/Express backend. REST APIs, JWT auth, MongoDB schema design.' },
  { title: 'Python Developer Intern', company: 'DataBridge Labs', location: 'Gurugram', jobType: 'Internship', salaryMin: 15000, salaryMax: 25000, experience: '0 years', skills: 'Python, SQL, Pandas', description: '6-month internship. Work on data pipelines, Pandas analysis and FastAPI services. Stipend + PPO chance.' },
  { title: 'Frontend Developer', company: 'PixelForge', location: 'Pune', jobType: 'Hybrid', salaryMin: 450000, salaryMax: 700000, experience: '0-1 years', skills: 'React, JavaScript, Tailwind CSS', description: 'Build responsive React interfaces, Tailwind styling, consume REST APIs, write clean reusable components.' },
  { title: 'Backend Developer', company: 'FinEdge Technologies', location: 'Mumbai', jobType: 'Full-time', salaryMin: 700000, salaryMax: 1200000, experience: '1-2 years', skills: 'Node.js, Express, MongoDB, Redis', description: 'Design REST APIs in Express, MongoDB modelling, Redis caching, Docker deployment.' },
  { title: 'Data Analyst', company: 'Insight Analytics', location: 'Hyderabad', jobType: 'Full-time', salaryMin: 400000, salaryMax: 650000, experience: '0-1 years', skills: 'SQL, Python, Excel, Power BI', description: 'SQL reporting, dashboards in Power BI, data cleaning with Python/Pandas.' },
  { title: 'DevOps Intern', company: 'ScaleUp Systems', location: 'Noida', jobType: 'Internship', salaryMin: 10000, salaryMax: 20000, experience: '0 years', skills: 'Linux, Docker, Git, AWS', description: 'Learn CI/CD, Docker containers, Linux administration and basic AWS in a 6-month internship.' },
  { title: 'Software Engineer - Fresher', company: 'CodeNest', location: 'Chennai', jobType: 'Full-time', salaryMin: 450000, salaryMax: 750000, experience: '0-1 years', skills: 'Java, SQL, DSA, OOP', description: 'Fresher software engineer role. Strong DSA + OOP + SQL. Training provided for the first 3 months.' },
];

async function seed() {
  if (await User.countDocuments()) return;
  const hash = (p) => bcrypt.hash(p, 10);
  const recruiter = await User.create({ name: 'Demo Recruiter', email: 'recruiter@portal.com', password: await hash('Recruiter@123'), role: 'recruiter', company: 'TechNova Solutions' });
  await User.create({ name: 'Demo Student', email: 'student@portal.com', password: await hash('Student@123'), role: 'student' });
  await User.create({ name: 'Demo Admin', email: 'admin@portal.com', password: await hash('Admin@123'), role: 'admin' });
  const deadline = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
  await Job.insertMany(SAMPLE_JOBS.map((j) => ({ ...j, deadline, recruiter: recruiter._id })));
  console.log('[SEED] Created demo users + 8 sample jobs');
}

module.exports = seed;
