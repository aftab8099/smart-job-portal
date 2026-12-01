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
    <div className="max-w-2xl mx-auto p-4"><div className="bg-white p-6 rounded shadow">
      <h1 className="text-2xl font-bold mb-4">Post a Job</h1>
      {err && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{err}</p>}
      <form onSubmit={submit} className="space-y-3">
        <input className="w-full border p-2 rounded" placeholder="Job title *" value={form.title} onChange={set('title')} required />
        <input className="w-full border p-2 rounded" placeholder="Company *" value={form.company} onChange={set('company')} required />
        <input className="w-full border p-2 rounded" placeholder="Location *" value={form.location} onChange={set('location')} required />
        <select className="w-full border p-2 rounded" value={form.jobType} onChange={set('jobType')}><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Remote</option><option>Hybrid</option></select>
        <div className="grid grid-cols-2 gap-3">
          <input className="border p-2 rounded" type="number" placeholder="Salary min (₹)" value={form.salaryMin} onChange={set('salaryMin')} />
          <input className="border p-2 rounded" type="number" placeholder="Salary max (₹)" value={form.salaryMax} onChange={set('salaryMax')} />
        </div>
        <input className="w-full border p-2 rounded" placeholder="Experience (e.g. 0-1 years)" value={form.experience} onChange={set('experience')} />
        <input className="w-full border p-2 rounded" placeholder="Skills (comma separated)" value={form.skills} onChange={set('skills')} />
        <textarea className="w-full border p-2 rounded" rows="4" placeholder="Job description *" value={form.description} onChange={set('description')} required />
        <input className="w-full border p-2 rounded" type="date" value={form.deadline} onChange={set('deadline')} />
        <button className="w-full bg-blue-700 text-white py-2 rounded">Publish Job</button>
      </form>
    </div></div>
  );
}
