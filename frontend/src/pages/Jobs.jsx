import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const typeBadge = (t) =>
  t === 'Internship' ? 'badge badge-amber' : t === 'Remote' ? 'badge badge-green' : 'badge badge-indigo';

export default function Jobs() {
  const [jobs, setJobs] = useState([]); const [total, setTotal] = useState(0);
  const [f, setF] = useState({ q: '', location: '', jobType: '', salaryMin: '', skills: '', company: '' });
  const load = async () => {
    const params = new URLSearchParams(Object.fromEntries(Object.entries(f).filter(([, v]) => v)));
    const d = await api(`/api/jobs?${params}`);
    setJobs(d.jobs || d); setTotal(d.total ?? (d.jobs || d).length);
  };
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const companies = new Set(jobs.map((j) => j.company)).size;
  const locations = new Set(jobs.map((j) => j.location)).size;
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 text-white">
        <div className="max-w-6xl mx-auto px-4 pt-12 pb-16 sm:pt-16 sm:pb-20 text-center">
          <span className="badge bg-white/15 text-white ring-1 ring-inset ring-white/25 !text-xs">✦ Fresher-friendly jobs</span>
          <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">Find your first job.<br className="hidden sm:block" /> Apply in one click.</h1>
          <p className="mt-3 text-indigo-100 text-base sm:text-lg max-w-2xl mx-auto">Browse openings, upload your resume once, and track every application — Applied, Shortlisted, Rejected — all in one place.</p>
          <form
            className="mt-7 max-w-2xl mx-auto flex flex-col sm:flex-row gap-2 bg-white p-2 rounded-2xl shadow-lift"
            onSubmit={(e) => { e.preventDefault(); load(); }}
          >
            <input className="flex-1 rounded-xl border-0 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-200" placeholder="🔍  Job title, keyword or skill…" value={f.q} onChange={set('q')} />
            <input className="sm:w-44 rounded-xl border-0 bg-slate-50 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-200" placeholder="📍 Location" value={f.location} onChange={set('location')} />
            <button type="submit" className="btn-primary !py-3">Search</button>
          </form>
          <div className="mt-7 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm">
            <span><b className="text-xl font-extrabold">{total}</b> <span className="text-indigo-100">open jobs</span></span>
            <span><b className="text-xl font-extrabold">{companies}</b> <span className="text-indigo-100">companies</span></span>
            <span><b className="text-xl font-extrabold">{locations}</b> <span className="text-indigo-100">locations</span></span>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 -mt-8 pb-12">
        {/* Filters */}
        <div className="card card-hover p-4 sm:p-5">
          <p className="text-sm font-bold text-slate-700 mb-3">Refine results</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <select className="input" value={f.jobType} onChange={set('jobType')}>
              <option value="">All types</option><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Remote</option><option>Hybrid</option>
            </select>
            <input className="input" type="number" placeholder="Min salary (₹/yr)" value={f.salaryMin} onChange={set('salaryMin')} />
            <input className="input" placeholder="Skills (e.g. Python)" value={f.skills} onChange={set('skills')} />
            <input className="input" placeholder="Company" value={f.company} onChange={set('company')} />
            <input className="input" placeholder="Location" value={f.location} onChange={set('location')} />
            <button onClick={load} className="btn-primary">Apply filters</button>
          </div>
        </div>

        <div className="flex items-baseline justify-between mt-8 mb-4">
          <h2 className="section-title text-xl sm:text-2xl">Latest jobs</h2>
          <span className="text-sm text-slate-500 font-medium">{total} result{total === 1 ? '' : 's'}</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((j) => (
            <Link key={j._id} to={`/jobs/${j._id}`} className="card card-hover p-5 block">
              <div className="flex items-start gap-3">
                <span className="w-11 h-11 shrink-0 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white grid place-items-center text-lg font-extrabold">{j.company?.[0]?.toUpperCase() || 'J'}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-lg text-slate-900 leading-snug">{j.title}</h3>
                    <span className={typeBadge(j.jobType)}>{j.jobType}</span>
                  </div>
                  <p className="text-slate-500 text-sm mt-0.5 truncate">{j.company} • 📍 {j.location}</p>
                </div>
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800">₹{j.salaryMin?.toLocaleString('en-IN')} – ₹{j.salaryMax?.toLocaleString('en-IN')} <span className="font-normal text-slate-400">/ year</span></p>
              <p className="text-sm text-slate-500 mt-1">{j.experience || 'Fresher welcome'}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {(j.skills || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5).map((s) => (
                  <span key={s} className="badge badge-slate">{s}</span>
                ))}
              </div>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                <p className="text-xs text-slate-400">{j.applicationsCount ?? 0} applicants • {j.views} views</p>
                <span className="text-sm font-semibold text-brand-600">View job →</span>
              </div>
            </Link>
          ))}
        </div>
        {jobs.length === 0 && (
          <div className="card p-10 text-center mt-2">
            <p className="text-3xl mb-2">🔍</p>
            <p className="font-bold text-slate-800">No jobs match these filters.</p>
            <p className="text-sm text-slate-500 mt-1">Try clearing a filter or searching a different keyword.</p>
          </div>
        )}
      </div>
    </div>
  );
}
