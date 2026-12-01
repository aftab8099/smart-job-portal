import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, getUser } from '../api.js';

export default function JobDetail() {
  const { id } = useParams();
  const [job, setJob] = useState(null); const [msg, setMsg] = useState(''); const [note, setNote] = useState('');
  const user = getUser();
  useEffect(() => { api(`/api/jobs/${id}`).then(setJob).catch((e) => setMsg(e.message)); }, [id]);
  const apply = async () => {
    setMsg('');
    try { await api('/api/applications', { method: 'POST', body: { jobId: id, coverNote: note } }); setMsg('Applied successfully! Track it under My Applications.'); }
    catch (e) { setMsg(e.message + (e.message.includes('resume') ? ' Go to Profile to upload it first.' : '')); }
  };
  if (!job) return <div className="max-w-3xl mx-auto px-4 py-16"><div className="card p-8 text-center text-slate-500">{msg || 'Loading…'}</div></div>;
  const applied = msg.startsWith('Applied successfully');
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to="/jobs" className="text-sm font-semibold text-brand-600 hover:text-brand-700">← Back to jobs</Link>
      <div className="card p-6 sm:p-8 mt-3">
        <div className="flex items-start gap-4">
          <span className="w-14 h-14 shrink-0 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white grid place-items-center text-2xl font-extrabold">{job.company?.[0]?.toUpperCase() || 'J'}</span>
          <div className="min-w-0">
            <h1 className="section-title">{job.title}</h1>
            <p className="text-slate-500 mt-1">{job.company} • 📍 {job.location}</p>
            <span className="badge badge-indigo mt-2">{job.jobType}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          <div className="bg-slate-50 rounded-xl p-3"><p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Salary</p><p className="font-bold text-slate-800 text-sm mt-1">₹{job.salaryMin?.toLocaleString('en-IN')} – ₹{job.salaryMax?.toLocaleString('en-IN')}</p></div>
          <div className="bg-slate-50 rounded-xl p-3"><p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Experience</p><p className="font-bold text-slate-800 text-sm mt-1">{job.experience || '—'}</p></div>
          <div className="bg-slate-50 rounded-xl p-3"><p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Applicants</p><p className="font-bold text-slate-800 text-sm mt-1">{job.applicationsCount ?? 0}</p></div>
          <div className="bg-slate-50 rounded-xl p-3"><p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Deadline</p><p className="font-bold text-slate-800 text-sm mt-1">{job.deadline ? new Date(job.deadline).toDateString() : '—'}</p></div>
        </div>
        <h2 className="font-bold text-slate-900 mt-6 mb-2">Skills required</h2>
        <div className="flex flex-wrap gap-1.5">
          {(job.skills || '').split(',').map((s) => s.trim()).filter(Boolean).map((s) => (
            <span key={s} className="badge badge-slate">{s}</span>
          ))}
        </div>
        <h2 className="font-bold text-slate-900 mt-6 mb-2">About this role</h2>
        <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{job.description}</p>
        <p className="text-xs text-slate-400 mt-4">{job.views} views</p>
        {msg && <p className={`${applied ? 'alert-success' : 'alert-info'} mt-5`}>{msg}</p>}
        {user?.role === 'student' && (<div className="mt-6 border-t border-slate-100 pt-5">
          <label className="label" htmlFor="cover-note">Cover note (optional)</label>
          <textarea id="cover-note" className="input" rows="3" placeholder="Tell the recruiter why you fit this role…" value={note} onChange={(e) => setNote(e.target.value)} />
          <button onClick={apply} className="btn-primary mt-3 w-full sm:w-auto">Apply Now →</button>
        </div>)}
        {!user && <p className="mt-6 alert-info"><Link to="/login" className="font-semibold underline">Login as a student</Link> to apply for this job.</p>}
        {user?.role === 'recruiter' && <p className="mt-6 text-sm text-slate-500">Recruiters cannot apply — see your applications in the Recruiter Dashboard.</p>}
      </div>
    </div>
  );
}
