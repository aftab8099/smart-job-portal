import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function Jobs() {
  const [jobs, setJobs] = useState([]); const [total, setTotal] = useState(0);
  const [f, setF] = useState({ q: '', location: '', jobType: '', salaryMin: '', skills: '', company: '' });
  const load = async () => {
    const params = new URLSearchParams(Object.fromEntries(Object.entries(f).filter(([, v]) => v)));
    const d = await api(`/api/jobs?${params}`);
    setJobs(d.jobs || d); setTotal(d.total ?? (d.jobs || d).length);
  };
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Browse Jobs ({total})</h1>
      <div className="bg-white p-4 rounded shadow grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
        <input className="border p-2 rounded" placeholder="Keyword / title" value={f.q} onChange={set('q')} />
        <input className="border p-2 rounded" placeholder="Location" value={f.location} onChange={set('location')} />
        <select className="border p-2 rounded" value={f.jobType} onChange={set('jobType')}>
          <option value="">All types</option><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Remote</option><option>Hybrid</option>
        </select>
        <input className="border p-2 rounded" type="number" placeholder="Min salary (₹/yr)" value={f.salaryMin} onChange={set('salaryMin')} />
        <input className="border p-2 rounded" placeholder="Skills (e.g. Python)" value={f.skills} onChange={set('skills')} />
        <input className="border p-2 rounded" placeholder="Company" value={f.company} onChange={set('company')} />
        <button onClick={load} className="bg-blue-700 text-white py-2 rounded">Search / Filter</button>
      </div>
      {jobs.map((j) => (
        <Link key={j._id} to={`/jobs/${j._id}`} className="block bg-white p-4 rounded shadow mb-3 hover:shadow-md">
          <div className="flex justify-between"><h2 className="font-bold text-lg">{j.title}</h2><span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded h-fit">{j.jobType}</span></div>
          <p className="text-slate-600">{j.company} • {j.location} • {j.experience || 'Fresher welcome'}</p>
          <p className="text-sm mt-1">₹{j.salaryMin?.toLocaleString('en-IN')} – ₹{j.salaryMax?.toLocaleString('en-IN')} • {j.skills}</p>
          <p className="text-sm text-slate-500">{j.applicationsCount ?? 0} applicants • {j.views} views</p>
        </Link>
      ))}
      {jobs.length === 0 && <p className="bg-white p-4 rounded">No jobs match these filters.</p>}
    </div>
  );
}
