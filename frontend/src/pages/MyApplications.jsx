import { useEffect, useState } from 'react';
import { api } from '../api.js';

const badge = (s) => s === 'Shortlisted' ? 'badge badge-green' : s === 'Rejected' ? 'badge badge-red' : 'badge badge-amber';

export default function MyApplications() {
  const [apps, setApps] = useState([]); const [notes, setNotes] = useState([]);
  useEffect(() => {
    api('/api/applications/my').then(setApps).catch(() => {});
    api('/api/auth/notifications').then(setNotes).catch(() => {});
  }, []);
  const counts = { Applied: apps.filter((a) => a.status === 'Applied').length, Shortlisted: apps.filter((a) => a.status === 'Shortlisted').length, Rejected: apps.filter((a) => a.status === 'Rejected').length };
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="page-head">
        <h1 className="section-title">My Applications 📋</h1>
        <p className="text-slate-500 mt-1 text-sm">Track every job you applied to, in one place.</p>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="card p-4 text-center"><p className="text-2xl font-extrabold text-amber-600">{counts.Applied}</p><p className="text-xs font-semibold text-slate-500 mt-0.5">Applied</p></div>
        <div className="card p-4 text-center"><p className="text-2xl font-extrabold text-emerald-600">{counts.Shortlisted}</p><p className="text-xs font-semibold text-slate-500 mt-0.5">Shortlisted</p></div>
        <div className="card p-4 text-center"><p className="text-2xl font-extrabold text-red-500">{counts.Rejected}</p><p className="text-xs font-semibold text-slate-500 mt-0.5">Rejected</p></div>
      </div>
      {apps.length === 0 && <div className="card p-8 text-center"><p className="text-3xl mb-2">📭</p><p className="font-bold text-slate-800">You have not applied to any job yet.</p><p className="text-sm text-slate-500 mt-1">Browse jobs and hit Apply — your applications will show up here.</p></div>}
      <div className="space-y-3">
        {apps.map((a) => (
          <div key={a._id} className="card card-hover p-4 sm:p-5 flex flex-wrap justify-between items-center gap-3">
            <div><h2 className="font-bold text-slate-900">{a.jobTitle}</h2><p className="text-slate-500 text-sm mt-0.5">{a.jobCompany} • Applied {new Date(a.createdAt).toLocaleDateString()}</p></div>
            <span className={badge(a.status)}>{a.status}</span>
          </div>
        ))}
      </div>
      <h2 className="text-xl font-bold text-slate-900 mt-8 mb-3">Notifications 🔔</h2>
      {notes.length === 0 && <div className="card p-5 text-sm text-slate-500">No notifications yet — status changes will appear here (and by email if SMTP is configured).</div>}
      <div className="space-y-2">
        {notes.map((n) => <div key={n._id} className="card p-4"><p className="font-semibold text-slate-800 text-sm">{n.title}</p><p className="text-sm text-slate-500 mt-0.5">{n.message}</p></div>)}
      </div>
    </div>
  );
}
