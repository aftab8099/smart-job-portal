import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

const EMPTY = { title: '', company: '', location: '', jobType: 'Full-time', salaryMin: '', salaryMax: '', experience: '0-1 years', skills: '', description: '', deadline: '' };

export default function PostJob() {
  const [form, setForm] = useState(EMPTY); const [err, setErr] = useState('');
  const nav = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const body = { ...form, salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined, salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined, deadline: form.deadline || undefined };
      await api('/api/jobs', { method: 'POST', body }); nav('/recruiter');
    } catch (e2) { setErr(e2.message); }
  };
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="page-head">
        <h1 className="section-title">Post a Job 📢</h1>
        <p className="text-slate-500 mt-1 text-sm">Fill in the details — your job goes live instantly for students.</p>
      </div>
      <div className="card p-6 sm:p-8">
        {err && <p className="alert-error mb-4">{err}</p>}
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label" htmlFor="title">Job title *</label><input id="title" className="input" placeholder="e.g. Junior Data Engineer" value={form.title} onChange={set('title')} required /></div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label" htmlFor="company">Company *</label><input id="company" className="input" placeholder="Company name" value={form.company} onChange={set('company')} required /></div>
            <div><label className="label" htmlFor="location">Location *</label><input id="location" className="input" placeholder="e.g. Bengaluru / Remote" value={form.location} onChange={set('location')} required /></div>
          </div>
          <div><label className="label" htmlFor="jobType">Job type</label><select id="jobType" className="input" value={form.jobType} onChange={set('jobType')}><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Remote</option><option>Hybrid</option></select></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label" htmlFor="salaryMin">Salary min (₹)</label><input id="salaryMin" className="input" type="number" placeholder="e.g. 300000" value={form.salaryMin} onChange={set('salaryMin')} /></div>
            <div><label className="label" htmlFor="salaryMax">Salary max (₹)</label><input id="salaryMax" className="input" type="number" placeholder="e.g. 500000" value={form.salaryMax} onChange={set('salaryMax')} /></div>
          </div>
          <div><label className="label" htmlFor="experience">Experience</label><input id="experience" className="input" placeholder="Experience (e.g. 0-1 years)" value={form.experience} onChange={set('experience')} /></div>
          <div><label className="label" htmlFor="skills">Skills</label><input id="skills" className="input" placeholder="Skills (comma separated)" value={form.skills} onChange={set('skills')} /></div>
          <div><label className="label" htmlFor="description">Job description *</label><textarea id="description" className="input" rows="5" placeholder="What will the candidate do? What should they know?" value={form.description} onChange={set('description')} required /></div>
          <div><label className="label" htmlFor="deadline">Application deadline</label><input id="deadline" className="input" type="date" value={form.deadline} onChange={set('deadline')} /></div>
          <button className="btn-primary w-full">Publish Job →</button>
        </form>
      </div>
    </div>
  );
}
