import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState([]); const [apps, setApps] = useState([]); const [msg, setMsg] = useState('');
  const load = async () => { setJobs(await api('/api/jobs/my')); setApps(await api('/api/applications/recruiter')); };
  useEffect(() => { load().catch((e) => setMsg(e.message)); }, []);
  const change = async (id, status) => { await api(`/api/applications/${id}/status`, { method: 'PUT', body: { status } }); load(); };
  const close = async (id) => { await api(`/api/jobs/${id}/close`, { method: 'POST' }); load(); };
  const totalViews = jobs.reduce((s, j) => s + (j.views || 0), 0);
  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Recruiter Dashboard</h1>
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="bg-white p-4 rounded shadow"><p className="text-2xl font-bold">{jobs.length}</p><p>Jobs posted</p></div>
        <div className="bg-white p-4 rounded shadow"><p className="text-2xl font-bold">{apps.length}</p><p>Total applicants</p></div>
        <div className="bg-white p-4 rounded shadow"><p className="text-2xl font-bold">{totalViews}</p><p>Total job views</p></div>
      </div>
      {msg && <p className="bg-red-100 p-2 rounded mb-3">{msg}</p>}
      <h2 className="text-xl font-bold mb-2">My Jobs</h2>
      {jobs.map((j) => <div key={j._id} className="bg-white p-3 rounded shadow mb-2 flex justify-between"><span><b>{j.title}</b> — {j.company} • {j.applicationsCount} applicants • {j.views} views • {j.isActive ? 'Open' : 'Closed'}</span>{j.isActive && <button onClick={() => close(j._id)} className="text-red-700 underline text-sm">Close</button>}</div>)}
      <h2 className="text-xl font-bold mt-5 mb-2">Applications</h2>
      {apps.length === 0 && <p className="bg-white p-4 rounded">No applications yet.</p>}
      {apps.map((a) => (
        <div key={a._id} className="bg-white p-3 rounded shadow mb-2 flex flex-wrap justify-between items-center gap-2">
          <span><b>{a.studentName}</b> ({a.studentEmail}) — {a.jobTitle}</span>
          <span className="flex gap-2 items-center"><span className="text-sm font-semibold">{a.status}</span>
            <button onClick={() => change(a._id, 'Shortlisted')} className="bg-green-600 text-white px-2 py-1 rounded text-sm">Shortlist</button>
            <button onClick={() => change(a._id, 'Rejected')} className="bg-red-600 text-white px-2 py-1 rounded text-sm">Reject</button>
            <button onClick={() => change(a._id, 'Applied')} className="bg-slate-500 text-white px-2 py-1 rounded text-sm">Reset</button>
          </span>
        </div>
      ))}
    </div>
  );
}
