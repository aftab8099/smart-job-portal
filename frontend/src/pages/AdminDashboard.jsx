import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null); const [users, setUsers] = useState([]); const [jobs, setJobs] = useState([]);
  const load = async () => { setStats(await api('/api/admin/stats')); setUsers(await api('/api/admin/users')); setJobs(await api('/api/admin/jobs')); };
  useEffect(() => { load().catch(() => {}); }, []);
  if (!stats) return <div className="max-w-5xl mx-auto px-4 py-16"><div className="card p-8 text-center text-slate-500">Loading…</div></div>;
  const cards = [
    ['Users', stats.totalUsers, 'text-brand-600'], ['Students', stats.totalStudents, 'text-emerald-600'],
    ['Recruiters', stats.totalRecruiters, 'text-violet-600'], ['Jobs', stats.totalJobs, 'text-sky-600'],
    ['Active Jobs', stats.activeJobs, 'text-amber-600'], ['Applications', stats.totalApplications, 'text-rose-600'],
    ['Shortlisted', stats.shortlisted, 'text-green-600'],
  ];
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="page-head">
        <h1 className="section-title">Admin Dashboard 🛡️</h1>
        <p className="text-slate-500 mt-1 text-sm">Platform overview, users, and jobs.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {cards.map(([k, v, color]) => (
          <div key={k} className="card p-5"><p className={`text-3xl font-extrabold ${color}`}>{v}</p><p className="text-sm font-medium text-slate-500 mt-1">{k}</p></div>
        ))}
      </div>
      <h2 className="text-xl font-bold text-slate-900 mb-3">All Users</h2>
      <div className="space-y-2 mb-6">
        {users.map((u) => (
          <div key={u._id} className="card p-4 flex flex-wrap justify-between items-center gap-2">
            <span className="text-sm"><b className="text-slate-900">{u.name}</b> <span className="text-slate-500">— {u.email}</span> <span className={u.role === 'admin' ? 'badge badge-red' : u.role === 'recruiter' ? 'badge badge-indigo' : 'badge badge-green'}>{u.role}</span> {!u.isActive && <span className="badge badge-slate">DEACTIVATED</span>}</span>
            <button onClick={async () => { await api(`/api/admin/users/${u._id}/deactivate`, { method: 'PUT' }); load(); }} className="inline-flex items-center justify-center bg-orange-600 hover:bg-orange-700 text-white font-medium px-3 py-1.5 rounded-lg text-sm transition-colors">{u.isActive ? 'Deactivate' : 'Reactivate'}</button>
          </div>
        ))}
      </div>
      <h2 className="text-xl font-bold text-slate-900 mb-3">All Jobs</h2>
      <div className="space-y-2">
        {jobs.map((j) => (
          <div key={j._id} className="card p-4 flex flex-wrap justify-between items-center gap-2">
            <span className="text-sm"><b className="text-slate-900">{j.title}</b> <span className="text-slate-500">— {j.company} • {j.applicationsCount} applicants</span></span>
            <button onClick={async () => { await api(`/api/admin/jobs/${j._id}`, { method: 'DELETE' }); load(); }} className="btn-danger">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
