import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Jobs from './pages/Jobs.jsx';
import JobDetail from './pages/JobDetail.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import PostJob from './pages/PostJob.jsx';
import MyApplications from './pages/MyApplications.jsx';
import RecruiterDashboard from './pages/RecruiterDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Profile from './pages/Profile.jsx';
import { useAuth } from './auth.jsx';

function Guard({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <div className="card p-8 text-center">
        <p className="text-4xl mb-3">🔒</p>
        <h1 className="text-xl font-bold text-slate-900">Access denied</h1>
        <p className="text-slate-500 mt-1 text-sm">This page is not available for the role: <span className="font-semibold text-slate-700">{user.role}</span></p>
      </div>
    </div>
  );
  return children;
}

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<Jobs />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/post-job" element={<Guard roles={['recruiter']}><PostJob /></Guard>} />
        <Route path="/my-applications" element={<Guard roles={['student']}><MyApplications /></Guard>} />
        <Route path="/recruiter" element={<Guard roles={['recruiter']}><RecruiterDashboard /></Guard>} />
        <Route path="/admin" element={<Guard roles={['admin']}><AdminDashboard /></Guard>} />
        <Route path="/profile" element={<Guard roles={['student']}><Profile /></Guard>} />
      </Routes>
      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row gap-2 items-center justify-between text-sm text-slate-500">
          <span><span className="font-bold text-slate-700">Smart Job Portal</span> — find jobs, apply, track.</span>
          <span>Students • Recruiters • Admins</span>
        </div>
      </footer>
    </div>
  );
}
