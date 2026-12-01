import { useEffect, useState } from 'react';
import { api } from '../api.js';

const badge = (s) => s === 'Shortlisted' ? 'bg-green-100 text-green-800' : s === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800';

export default function MyApplications() {
  const [apps, setApps] = useState([]); const [notes, setNotes] = useState([]);
  useEffect(() => {
    api('/api/applications/my').then(setApps).catch(() => {});
    api('/api/auth/notifications').then(setNotes).catch(() => {});
  }, []);
  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">My Applications</h1>
      {apps.length === 0 && <p className="bg-white p-4 rounded">You have not applied to any job yet.</p>}
      {apps.map((a) => (
        <div key={a._id} className="bg-white p-4 rounded shadow mb-3 flex justify-between items-center">
          <div><h2 className="font-bold">{a.jobTitle}</h2><p className="text-slate-600 text-sm">{a.jobCompany} • Applied {new Date(a.createdAt).toLocaleDateString()}</p></div>
          <span className={`px-3 py-1 rounded text-sm ${badge(a.status)}`}>{a.status}</span>
        </div>
      ))}
      <h2 className="text-xl font-bold mt-6 mb-3">Notifications</h2>
      {notes.length === 0 && <p className="bg-white p-4 rounded text-sm">No notifications yet — status changes will appear here (and by email if SMTP is configured).</p>}
      {notes.map((n) => <div key={n._id} className="bg-white p-3 rounded shadow mb-2"><b>{n.title}</b><p className="text-sm">{n.message}</p></div>)}
    </div>
  );
}
