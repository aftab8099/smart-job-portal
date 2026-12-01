import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

const linkCls = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`;

const roleBadge = (role) =>
  role === 'admin' ? 'badge badge-red' : role === 'recruiter' ? 'badge badge-indigo' : 'badge badge-green';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
      <nav className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-2">
        <Link to="/" className="flex items-center gap-2.5 mr-2 shrink-0">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white grid place-items-center text-lg font-black shadow-sm">S</span>
          <span className="leading-tight">
            <span className="block font-extrabold tracking-tight text-slate-900 text-[17px]">Smart Job Portal</span>
            <span className="hidden sm:block text-[11px] font-medium text-slate-400 -mt-0.5">Find • Apply • Track</span>
          </span>
        </Link>
        <div className="hidden md:flex items-center gap-1">
          <NavLink to="/jobs" className={linkCls}>Browse Jobs</NavLink>
          {user?.role === 'student' && (<>
            <NavLink to="/my-applications" className={linkCls}>My Applications</NavLink>
            <NavLink to="/profile" className={linkCls}>Profile / Resume</NavLink>
          </>)}
          {user?.role === 'recruiter' && (<>
            <NavLink to="/post-job" className={linkCls}>Post a Job</NavLink>
            <NavLink to="/recruiter" className={linkCls}>Recruiter Dashboard</NavLink>
          </>)}
          {user?.role === 'admin' && <NavLink to="/admin" className={linkCls}>Admin Dashboard</NavLink>}
        </div>
        <span className="flex-1" />
        {user ? (<>
          <span className="hidden lg:flex items-center gap-2 text-sm">
            <span className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 grid place-items-center font-bold">{user.name?.[0]?.toUpperCase() || 'U'}</span>
            <span className="font-semibold text-slate-700 max-w-[140px] truncate">{user.name}</span>
            <span className={roleBadge(user.role)}>{user.role}</span>
          </span>
          <button onClick={() => { logout(); nav('/login'); }} className="btn-ghost !px-3.5 !py-2 text-sm">Logout</button>
        </>) : (<>
          <Link to="/login" className="btn-ghost !px-4 !py-2 text-sm">Login</Link>
          <Link to="/register" className="btn-primary !px-4 !py-2 text-sm">Register</Link>
        </>)}
      </nav>
      {/* Mobile role links */}
      {user && (
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex gap-1 overflow-x-auto text-sm">
          <NavLink to="/jobs" className={linkCls}>Browse Jobs</NavLink>
          {user.role === 'student' && (<>
            <NavLink to="/my-applications" className={linkCls}>My Applications</NavLink>
            <NavLink to="/profile" className={linkCls}>Profile</NavLink>
          </>)}
          {user.role === 'recruiter' && (<>
            <NavLink to="/post-job" className={linkCls}>Post a Job</NavLink>
            <NavLink to="/recruiter" className={linkCls}>Dashboard</NavLink>
          </>)}
          {user.role === 'admin' && <NavLink to="/admin" className={linkCls}>Admin</NavLink>}
        </div>
      )}
    </header>
  );
}
