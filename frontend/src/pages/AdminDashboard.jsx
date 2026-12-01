import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null); const [users, setUsers] = useState([]); const [jobs, setJobs] = useState([]);
  const load = async () => { setStats(await api('/api/admin/stats')); setUsers(await api('/api/admin/users')); setJobs(await api('/api/admin/jobs')); };
  useEffect(() => { load().catch(() => {}); }, []);
  if (!stats) return <p className="p-6">Loading…</p>;
  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {Object.entries({ Users: stats.totalUsers, Students: stats.totalStudents, Recruiters: stats.totalRecruiters, Jobs: stats.totalJobs, 'Active Jobs': stats.activeJobs, Applications: stats.totalApplications, Shortlisted: stats.shortlisted }).map(([k, v]) => (
          <div key={k} className="bg-white p-4 rounded shadow"><p className="text-2xl font-bold">{v}</p><p>{k}</p></div>
        ))}
      </div>
      <h2 className="text-xl font-bold mb-2">All Users</h2>
      {users.map((u) => (
        <div key={u._id} className="bg-white p-3 rounded shadow mb-2 flex justify-between items-center">
          <span><b>{u.name}</b> — {u.email} ({u.role}) {u.isActive ? '' : '— DEACTIVATED'}</span>
          <button onClick={async () => { await api(`/api/admin/users/${u._id}/deactivate`, { method: 'PUT' }); load(); }} className="bg-orange-600 text-white px-2 py-1 rounded text-sm">{u.isActive ? 'Deactivate' : 'Reactivate'}</button>
        </div>
      ))}
      <h2 className="text-xl font-bold mt-5 mb-2">All Jobs</h2>
      {jobs.map((j) => (
        <div key={j._id} className="bg-white p-3 rounded shadow mb-2 flex justify-between items-center">
          <span><b>{j.title}</b> — {j.company} • {j.applicationsCount} applicants</span>
          <button onClick={async () => { await api(`/api/admin/jobs/${j._id}`, { method: 'DELETE' }); load(); }} className="bg-red-600 text-white px-2 py-1 rounded text-sm">Delete</button>
        </div>
      ))}
    </div>
  );
}
