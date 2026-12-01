import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <nav className="bg-blue-900 text-white px-4 py-3 flex flex-wrap gap-3 items-center">
      <Link to="/" className="font-bold text-lg mr-4">Smart Job Portal</Link>
      <Link to="/jobs" className="hover:underline">Browse Jobs</Link>
      {user?.role === 'student' && (<><Link to="/my-applications" className="hover:underline">My Applications</Link><Link to="/profile" className="hover:underline">Profile / Resume</Link></>)}
      {user?.role === 'recruiter' && (<><Link to="/post-job" className="hover:underline">Post a Job</Link><Link to="/recruiter" className="hover:underline">Recruiter Dashboard</Link></>)}
      {user?.role === 'admin' && <Link to="/admin" className="hover:underline">Admin Dashboard</Link>}
      <span className="flex-1" />
      {user ? (<>
        <span className="text-blue-200 text-sm">{user.name} ({user.role})</span>
        <button onClick={() => { logout(); nav('/login'); }} className="bg-blue-700 px-3 py-1 rounded">Logout</button>
      </>) : (<>
        <Link to="/login" className="hover:underline">Login</Link>
        <Link to="/register" className="bg-blue-600 px-3 py-1 rounded">Register</Link>
      </>)}
    </nav>
  );
}
