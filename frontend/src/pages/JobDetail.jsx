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
  if (!job) return <p className="p-6">{msg || 'Loading…'}</p>;
  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="bg-white p-6 rounded shadow">
        <h1 className="text-2xl font-bold">{job.title}</h1>
        <p className="text-slate-600 mt-1">{job.company} • {job.location} • {job.jobType}</p>
        <p className="mt-2">₹{job.salaryMin?.toLocaleString('en-IN')} – ₹{job.salaryMax?.toLocaleString('en-IN')} • Experience: {job.experience || '—'}</p>
        <p className="mt-2"><b>Skills:</b> {job.skills}</p>
        <p className="mt-3 whitespace-pre-wrap">{job.description}</p>
        <p className="text-sm text-slate-500 mt-3">{job.applicationsCount ?? 0} applicants • {job.views} views • Deadline: {job.deadline ? new Date(job.deadline).toDateString() : '—'}</p>
        {msg && <p className="bg-blue-100 p-2 rounded mt-4">{msg}</p>}
        {user?.role === 'student' && (<div className="mt-4">
          <textarea className="w-full border p-2 rounded" placeholder="Cover note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
          <button onClick={apply} className="bg-green-700 text-white px-4 py-2 rounded mt-2">Apply Now</button>
        </div>)}
        {!user && <p className="mt-4"><Link to="/login" className="text-blue-700 underline">Login as a student</Link> to apply.</p>}
        {user?.role === 'recruiter' && <p className="mt-4 text-sm text-slate-500">Recruiters cannot apply — see your applications in the Recruiter Dashboard.</p>}
      </div>
    </div>
  );
}
