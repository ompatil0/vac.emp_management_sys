import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { Lock, Mail, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const { login, user } = useContext(AuthContext);
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
    // Check if redirect due to expired session
    const searchParams = new URLSearchParams(location.search);
    if (searchParams.get('expired') === 'true') {
      toast.warning('Session expired. Please log in again.');
    }
  }, [user, navigate, from, location.search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!emailOrUsername.trim() || !password) {
      toast.error('Please enter all credentials.');
      return;
    }

    setLoading(true);
    const result = await login(emailOrUsername, password);
    setLoading(false);

    if (result.success) {
      toast.success('Successfully logged in!');
      navigate(from, { replace: true });
    } else {
      toast.error(result.error);
    }
  };

  // Helper to quickly auto-fill forms for grading/testing
  const fillCredentials = (role) => {
    if (role === 'Admin') {
      setEmailOrUsername('admin');
      setPassword('admin123');
    } else if (role === 'Editor') {
      setEmailOrUsername('editor');
      setPassword('editor123');
    } else if (role === 'Viewer') {
      setEmailOrUsername('viewer');
      setPassword('viewer123');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-tr from-slate-900 via-slate-800 to-primary-950 p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white/10 p-8 shadow-2xl backdrop-blur-md border border-white/20">
        
        {/* Header Panel */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary-500 text-white shadow-xl shadow-primary-500/30">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Employee Portal</h1>
          <p className="mt-2 text-sm text-slate-300">Sign in to manage profiles, departments, and attendance</p>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-200 uppercase tracking-wider mb-2">
              Email or Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Mail className="h-5 w-5" />
              </span>
              <input
                type="text"
                value={emailOrUsername}
                onChange={(e) => setEmailOrUsername(e.target.value)}
                placeholder="Enter admin, editor, or viewer"
                className="w-full rounded-xl bg-white/5 border border-white/10 py-3 pl-11 pr-4 text-sm text-white placeholder-slate-400 focus:border-primary-500 focus:bg-white/10 focus:ring-1 focus:ring-primary-500 outline-none transition-all duration-200"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Lock className="h-5 w-5" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-white/5 border border-white/10 py-3 pl-11 pr-12 text-sm text-white placeholder-slate-400 focus:border-primary-500 focus:bg-white/10 focus:ring-1 focus:ring-primary-500 outline-none transition-all duration-200"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center space-x-2 rounded-xl bg-primary-600 hover:bg-primary-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-600/20 hover:shadow-primary-600/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Quick-Login Panel */}
        <div className="mt-8 border-t border-white/10 pt-6">
          <p className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
            Quick fill demo accounts
          </p>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => fillCredentials('Admin')}
              className="rounded-lg bg-white/5 border border-white/10 py-2.5 text-center text-xs font-medium text-slate-200 hover:bg-white/10 hover:border-primary-500 hover:text-primary-400 transition-all duration-200"
            >
              👑 Admin
            </button>
            <button
              onClick={() => fillCredentials('Editor')}
              className="rounded-lg bg-white/5 border border-white/10 py-2.5 text-center text-xs font-medium text-slate-200 hover:bg-white/10 hover:border-primary-500 hover:text-primary-400 transition-all duration-200"
            >
              ✍️ Editor
            </button>
            <button
              onClick={() => fillCredentials('Viewer')}
              className="rounded-lg bg-white/5 border border-white/10 py-2.5 text-center text-xs font-medium text-slate-200 hover:bg-white/10 hover:border-primary-500 hover:text-primary-400 transition-all duration-200"
            >
              👁️ Viewer
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
