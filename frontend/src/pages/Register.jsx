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
    <div className="max-w-md mx-auto mt-10 bg-white p-6 rounded shadow">
      <h1 className="text-2xl font-bold mb-4">Register</h1>
      {err && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{err}</p>}
      <form onSubmit={submit} className="space-y-3">
        <input className="w-full border p-2 rounded" placeholder="Full name" value={form.name} onChange={set('name')} required />
        <input className="w-full border p-2 rounded" placeholder="Email" value={form.email} onChange={set('email')} required />
        <input className="w-full border p-2 rounded" type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={set('password')} required />
        <select className="w-full border p-2 rounded" value={form.role} onChange={set('role')}>
          <option value="student">Student</option><option value="recruiter">Recruiter</option><option value="admin">Admin</option>
        </select>
        {form.role === 'recruiter' && <input className="w-full border p-2 rounded" placeholder="Company" value={form.company} onChange={set('company')} />}
        <button className="w-full bg-blue-700 text-white py-2 rounded">Create account</button>
      </form>
      <p className="mt-3 text-sm">Already have an account? <Link to="/login" className="text-blue-700 underline">Login</Link></p>
    </div>
  );
}
