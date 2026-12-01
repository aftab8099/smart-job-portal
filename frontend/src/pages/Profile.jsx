import { useEffect, useState } from 'react';
import { api, getUser } from '../api.js';

export default function Profile() {
  const user = getUser();
  const [file, setFile] = useState(null); const [msg, setMsg] = useState(''); const [resume, setResume] = useState(null);
  const load = async () => { try { setResume(await api('/api/profile/resume')); } catch {} };
  useEffect(() => { load(); }, []);
  const upload = async (e) => {
    e.preventDefault(); setMsg('');
    if (!file) return setMsg('Choose a PDF file first.');
    const fd = new FormData(); fd.append('resume', file);
    try { const d = await api('/api/profile/resume', { method: 'POST', body: fd, isForm: true }); setMsg(`Uploaded: ${d.filename}`); load(); }
    catch (e2) { setMsg(e2.message); }
  };
  const uploaded = msg.startsWith('Uploaded');
  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-indigo-600 to-violet-600 px-6 py-6 text-white flex items-center gap-4">
          <span className="w-16 h-16 rounded-2xl bg-white/20 ring-1 ring-white/30 grid place-items-center text-2xl font-extrabold">{user?.name?.[0]?.toUpperCase() || 'U'}</span>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">{user?.name}</h1>
            <p className="text-indigo-100 text-sm">{user?.email}</p>
            <span className="badge bg-white/15 text-white ring-1 ring-inset ring-white/25 mt-1.5">{user?.role}</span>
          </div>
        </div>
        <div className="p-6">
          <h2 className="font-bold text-slate-900">Resume <span className="text-sm font-medium text-slate-400">(PDF, max 5MB)</span></h2>
          {resume?.filename ? (
            <div className="alert-success mt-3 flex items-center justify-between gap-2 flex-wrap">
              <span>Current resume: <a className="font-semibold underline" href={resume.url} target="_blank" rel="noreferrer">{resume.filename}</a></span>
              <span className="badge badge-green">Uploaded ✓</span>
            </div>
          ) : (
            <p className="alert-info mt-3">No resume uploaded yet — you must upload a resume before you can apply to jobs.</p>
          )}
          <form onSubmit={upload} className="space-y-3 mt-5">
            <label className="block border-2 border-dashed border-slate-200 hover:border-brand-300 rounded-2xl p-5 text-center cursor-pointer transition-colors bg-slate-50">
              <span className="text-2xl">📄</span>
              <span className="block text-sm font-semibold text-slate-700 mt-1">{file ? file.name : 'Choose a PDF file'}</span>
              <span className="block text-xs text-slate-400 mt-0.5">PDF only, up to 5MB</span>
              <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} className="hidden" />
            </label>
            <button className="btn-primary w-full">Upload Resume</button>
          </form>
          {msg && <p className={`${uploaded ? 'alert-success' : 'alert-info'} mt-4`}>{msg}</p>}
        </div>
      </div>
    </div>
  );
}
