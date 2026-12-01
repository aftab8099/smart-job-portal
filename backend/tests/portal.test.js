const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo, app;
const login = async (email, password) => {
  const r = await request(app).post('/api/auth/login').send({ email, password });
  expect(r.status).toBe(200);
  return r.body.token;
};
const auth = (t) => ({ Authorization: `Bearer ${t}` });

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.JWT_SECRET = 'test-secret';
  await mongoose.connect(mongo.getUri());
  app = require('../app');
  await require('../utils/seed')();
}, 120000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

describe('Smart Job Portal API', () => {
  test('register + login works and rejects bad password', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'Test Student', email: 'tstudent@test.com', password: 'Pass@123', role: 'student' });
    expect(r.status).toBe(200);
    expect(r.body.user.role).toBe('student');
    expect(r.body.token).toBeTruthy();
    const bad = await request(app).post('/api/auth/login').send({ email: 'tstudent@test.com', password: 'wrong' });
    expect(bad.status).toBe(401);
  });

  test('seeded jobs exist and filters work (location, jobType, keyword)', async () => {
    const all = await request(app).get('/api/jobs');
    expect(all.status).toBe(200);
    expect(all.body.total >= 6).toBe(true);
    const blr = await request(app).get('/api/jobs').query({ location: 'Bengaluru' });
    expect(blr.body.jobs.length >= 1).toBe(true);
    expect(blr.body.jobs.every((j) => j.location.includes('Bengaluru'))).toBe(true);
    const intern = await request(app).get('/api/jobs').query({ jobType: 'Internship' });
    expect(intern.body.jobs.every((j) => j.jobType === 'Internship')).toBe(true);
    const q = await request(app).get('/api/jobs').query({ q: 'Data Engineer' });
    expect(q.body.jobs.length >= 1).toBe(true);
  });

  test('recruiter can post a job, student cannot (403)', async () => {
    const rec = await login('recruiter@portal.com', 'Recruiter@123');
    const r = await request(app).post('/api/jobs').set(auth(rec)).send({ title: 'Test Dev', company: 'TestCo', location: 'Remote', jobType: 'Remote', salaryMin: 500000, salaryMax: 800000, experience: '0-1 years', skills: 'Python, React', description: 'Test job' });
    expect(r.status).toBe(201);
    expect(r.body.title).toBe('Test Dev');
    const stu = await login('student@portal.com', 'Student@123');
    const denied = await request(app).post('/api/jobs').set(auth(stu)).send({ title: 'X', company: 'X', location: 'X', jobType: 'Full-time', description: 'X' });
    expect(denied.status).toBe(403);
  });

  test('duplicate application is prevented (resume upload first)', async () => {
    const stu = await login('student@portal.com', 'Student@123');
    const pdf = Buffer.from('%PDF-1.4 fake resume content');
    const up = await request(app).post('/api/profile/resume').set(auth(stu)).attach('resume', pdf, 'resume.pdf');
    expect(up.status).toBe(200);
    const jobs = (await request(app).get('/api/jobs')).body.jobs;
    const first = await request(app).post('/api/applications').set(auth(stu)).send({ jobId: jobs[0]._id });
    expect(first.status).toBe(201);
    const dup = await request(app).post('/api/applications').set(auth(stu)).send({ jobId: jobs[0]._id });
    expect(dup.status).toBe(400);
    expect(dup.body.message.toLowerCase()).toContain('already applied');
  });

  test('status change: student forbidden, recruiter can Shortlist, notification created', async () => {
    const stu = await login('student@portal.com', 'Student@123');
    const my = await request(app).get('/api/applications/my').set(auth(stu));
    expect(my.body.length >= 1).toBe(true);
    const appId = my.body[0]._id;
    const denied = await request(app).put(`/api/applications/${appId}/status`).set(auth(stu)).send({ status: 'Shortlisted' });
    expect(denied.status).toBe(403);
    const rec = await login('recruiter@portal.com', 'Recruiter@123');
    const ok = await request(app).put(`/api/applications/${appId}/status`).set(auth(rec)).send({ status: 'Shortlisted' });
    expect(ok.status).toBe(200);
    expect(ok.body.status).toBe('Shortlisted');
    const notes = await request(app).get('/api/auth/notifications').set(auth(stu));
    expect(notes.body.length >= 1).toBe(true);
  });

  test('admin stats work, student gets 403', async () => {
    const adm = await login('admin@portal.com', 'Admin@123');
    const r = await request(app).get('/api/admin/stats').set(auth(adm));
    expect(r.status).toBe(200);
    expect(r.body.totalUsers >= 3).toBe(true);
    expect(r.body.totalJobs >= 6).toBe(true);
    const stu = await login('student@portal.com', 'Student@123');
    expect((await request(app).get('/api/admin/stats').set(auth(stu))).status).toBe(403);
  });
});
