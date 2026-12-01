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
  return (
    <div className="max-w-xl mx-auto p-4"><div className="bg-white p-6 rounded shadow">
      <h1 className="text-2xl font-bold mb-2">My Profile</h1>
      <p><b>Name:</b> {user?.name}</p><p><b>Email:</b> {user?.email}</p><p><b>Role:</b> {user?.role}</p>
      <h2 className="text-lg font-bold mt-5 mb-2">Resume (PDF, max 5MB)</h2>
      {resume?.filename && <p className="mb-2">Current resume: <a className="text-blue-700 underline" href={resume.url} target="_blank" rel="noreferrer">{resume.filename}</a> — you must upload a resume before you can apply to jobs.</p>}
      <form onSubmit={upload} className="space-y-3">
        <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} className="w-full border p-2 rounded" />
        <button className="bg-blue-700 text-white px-4 py-2 rounded">Upload Resume</button>
      </form>
      {msg && <p className="bg-blue-100 p-2 rounded mt-3">{msg}</p>}
    </div></div>
  );
}
