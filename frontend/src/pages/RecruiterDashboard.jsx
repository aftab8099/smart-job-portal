import { useEffect, useState } from 'react';
import { api } from '../api.js';

const statusBadge = (s) => s === 'Shortlisted' ? 'badge badge-green' : s === 'Rejected' ? 'badge badge-red' : 'badge badge-amber';

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState([]); const [apps, setApps] = useState([]); const [msg, setMsg] = useState('');
  const load = async () => { setJobs(await api('/api/jobs/my')); setApps(await api('/api/applications/recruiter')); };
  useEffect(() => { load().catch((e) => setMsg(e.message)); }, []);
  const change = async (id, status) => { await api(`/api/applications/${id}/status`, { method: 'PUT', body: { status } }); load(); };
  const close = async (id) => { await api(`/api/jobs/${id}/close`, { method: 'POST' }); load(); };
  const totalViews = jobs.reduce((s, j) => s + (j.views || 0), 0);
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="page-head">
        <h1 className="section-title">Recruiter Dashboard 💼</h1>
        <p className="text-slate-500 mt-1 text-sm">Your jobs, applicants, and views at a glance.</p>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="card p-5"><p className="text-3xl font-extrabold text-brand-600">{jobs.length}</p><p className="text-sm font-medium text-slate-500 mt-1">Jobs posted</p></div>
        <div className="card p-5"><p className="text-3xl font-extrabold text-violet-600">{apps.length}</p><p className="text-sm font-medium text-slate-500 mt-1">Total applicants</p></div>
        <div className="card p-5"><p className="text-3xl font-extrabold text-emerald-600">{totalViews}</p><p className="text-sm font-medium text-slate-500 mt-1">Total job views</p></div>
      </div>
      {msg && <p className="alert-error mb-4">{msg}</p>}
      <h2 className="text-xl font-bold text-slate-900 mb-3">My Jobs</h2>
      <div className="space-y-2 mb-6">
        {jobs.map((j) => (
          <div key={j._id} className="card p-4 flex flex-wrap justify-between items-center gap-2">
            <span className="text-sm"><b className="text-slate-900">{j.title}</b> <span className="text-slate-500">— {j.company} • {j.applicationsCount} applicants • {j.views} views</span></span>
            <span className="flex items-center gap-2"><span className={j.isActive ? 'badge badge-green' : 'badge badge-slate'}>{j.isActive ? 'Open' : 'Closed'}</span>{j.isActive && <button onClick={() => close(j._id)} className="text-red-600 hover:text-red-700 underline text-sm font-medium">Close</button>}</span>
          </div>
        ))}
        {jobs.length === 0 && <div className="card p-5 text-sm text-slate-500">No jobs posted yet.</div>}
      </div>
      <h2 className="text-xl font-bold text-slate-900 mb-3">Applications</h2>
      {apps.length === 0 && <div className="card p-5 text-sm text-slate-500">No applications yet.</div>}
      <div className="space-y-2">
        {apps.map((a) => (
          <div key={a._id} className="card p-4 flex flex-wrap justify-between items-center gap-3">
            <span className="text-sm"><b className="text-slate-900">{a.studentName}</b> <span className="text-slate-500">({a.studentEmail}) — {a.jobTitle}</span></span>
            <span className="flex gap-2 items-center flex-wrap">
              <span className={statusBadge(a.status)}>{a.status}</span>
              <button onClick={() => change(a._id, 'Shortlisted')} className="btn-success">Shortlist</button>
              <button onClick={() => change(a._id, 'Rejected')} className="btn-danger">Reject</button>
              <button onClick={() => change(a._id, 'Applied')} className="inline-flex items-center justify-center bg-slate-500 hover:bg-slate-600 text-white font-medium px-3 py-1.5 rounded-lg text-sm transition-colors">Reset</button>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
