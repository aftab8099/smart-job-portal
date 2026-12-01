import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', company: '' });
  const [err, setErr] = useState('');
  const { login } = useAuth(); const nav = useNavigate();
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { const d = await api('/api/auth/register', { method: 'POST', body: form }); login(d.token, d.user); nav('/jobs'); }
    catch (e2) { setErr(e2.message); }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-indigo-600 to-violet-600 px-6 py-7 text-white">
          <h1 className="text-2xl font-extrabold tracking-tight">Create your account ✨</h1>
          <p className="text-indigo-100 text-sm mt-1">Join as a student, recruiter, or admin — it takes a minute.</p>
        </div>
        <div className="p-6">
          {err && <p className="alert-error mb-4">{err}</p>}
          <form onSubmit={submit} className="space-y-4">
            <div><label className="label" htmlFor="name">Full name</label><input id="name" className="input" placeholder="Your name" value={form.name} onChange={set('name')} required /></div>
            <div><label className="label" htmlFor="email">Email</label><input id="email" className="input" placeholder="you@example.com" value={form.email} onChange={set('email')} required /></div>
            <div><label className="label" htmlFor="password">Password</label><input id="password" className="input" type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={set('password')} required /></div>
            <div><label className="label" htmlFor="role">I am a…</label>
              <select id="role" className="input" value={form.role} onChange={set('role')}>
                <option value="student">Student</option><option value="recruiter">Recruiter</option><option value="admin">Admin</option>
              </select>
            </div>
            {form.role === 'recruiter' && <div><label className="label" htmlFor="company">Company</label><input id="company" className="input" placeholder="Company name" value={form.company} onChange={set('company')} /></div>}
            <button className="btn-primary w-full">Create account →</button>
          </form>
          <p className="mt-4 text-sm text-center text-slate-500">Already have an account? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Login</Link></p>
        </div>
      </div>
    </div>
  );
}
