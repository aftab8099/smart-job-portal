import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

const DEMO = [
  ['Student', 'student@portal.com', 'Student@123'],
  ['Recruiter', 'recruiter@portal.com', 'Recruiter@123'],
  ['Admin', 'admin@portal.com', 'Admin@123'],
];

export default function Login() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const { login } = useAuth(); const nav = useNavigate();
  const submit = async (e, em, pw) => {
    e?.preventDefault(); setErr('');
    try { const d = await api('/api/auth/login', { method: 'POST', body: { email: em || email, password: pw || password } }); login(d.token, d.user); nav('/jobs'); }
    catch (e2) { setErr(e2.message); }
  };
  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-6 rounded shadow">
      <h1 className="text-2xl font-bold mb-4">Login</h1>
      {err && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{err}</p>}
      <form onSubmit={submit} className="space-y-3">
        <input className="w-full border p-2 rounded" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="w-full border p-2 rounded" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="w-full bg-blue-700 text-white py-2 rounded">Login</button>
      </form>
      <p className="mt-3 text-sm">No account? <Link to="/register" className="text-blue-700 underline">Register</Link></p>
      <div className="mt-5 border-t pt-3"><p className="font-semibold mb-2">Demo accounts (one click):</p>
        {DEMO.map(([role, em, pw]) => <button key={em} onClick={(e) => submit(e, em, pw)} className="block w-full text-left bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded mb-2 text-sm">{role}: {em} / {pw}</button>)}
      </div>
    </div>
  );
}
