
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn, ArrowLeft, Star } from 'lucide-react';
import { UserRole } from '../../types';
import { authService } from '../../services/authService';

interface LoginPageProps {
  onLogin: (role: UserRole) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authService.login({ identifier, password });

      // Map backend role to frontend UserRole
      const roleMap: Record<string, UserRole> = {
        'admin': 'Admin',
        'teacher': 'Teacher',
        'student': 'Student',
        'parent': 'Parent',
        'bus_driver': 'BusDriver',
        'clerk': 'Admin' // Map clerk to Admin for now or add new role
      };

      const userRole = roleMap[response.role] || 'Student'; // Default fall back
      onLogin(userRole);

      const from = (location.state as any)?.from?.pathname || "/portal";
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 paper-grid">
      <div className="max-w-md w-full">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-black text-gray-500 hover:text-blue-600 mb-10 group transition-colors uppercase tracking-widest">
          <ArrowLeft size={18} className="group-hover:-translate-x-2 transition-transform" /> Back to Website
        </Link>

        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-[2rem] mb-6 border-4 border-black shadow-[8px_8px_0_0_#000] rotate-6">
            <span className="text-white font-black text-4xl italic">E</span>
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Adventure Portal</h1>
          <p className="text-gray-500 mt-2 text-lg font-bold">Unlock the magic classroom!</p>
        </div>

        <div className="bg-white p-10 rounded-[3rem] border-8 border-black shadow-[16px_16px_0_0_#000]">
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold border-2 border-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-2">
              <label className="text-xs font-black text-black uppercase tracking-widest flex items-center gap-2 px-1">
                <Mail size={14} className="text-blue-600" /> My Email or Phone
              </label>
              <input
                required
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="me@magic-school.com or 07..."
                className="w-full p-5 bg-gray-50 border-4 border-black text-gray-900 rounded-[2rem] text-sm font-bold focus:ring-8 focus:ring-blue-100 outline-none transition-all placeholder:text-gray-400"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <label className="text-xs font-black text-black uppercase tracking-widest flex items-center gap-2">
                  <Lock size={14} className="text-blue-600" /> My Secret Code
                </label>
                <Link to="/forgot-password" size={12} className="text-[10px] font-black text-blue-600 hover:underline uppercase tracking-widest">Forgot?</Link>
              </div>
              <div className="relative">
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-5 bg-gray-50 border-4 border-black text-gray-900 rounded-[2rem] text-sm font-bold focus:ring-8 focus:ring-blue-100 outline-none transition-all placeholder:text-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-6 bg-blue-600 text-white rounded-[2rem] border-4 border-black font-black text-lg hover:bg-black transition-all transform active:scale-[0.95] shadow-[8px_8px_0_0_#000] flex items-center justify-center gap-3 bouncy-btn disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>Logging In...</>
              ) : (
                <><LogIn size={24} /> Enter Portal</>
              )}
            </button>
          </form>

          <div className="mt-10 pt-10 border-t-4 border-gray-100 text-center">
            <p className="text-sm text-gray-500 font-bold">
              New here?{' '}
              <Link to="/signup" className="text-blue-600 font-black hover:underline uppercase tracking-widest">Join the Club!</Link>
            </p>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-center gap-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
          <Star size={16} className="text-yellow-400 fill-yellow-400" />
          <span>Adventure Key V2.4</span>
          <Star size={16} className="text-yellow-400 fill-yellow-400" />
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
