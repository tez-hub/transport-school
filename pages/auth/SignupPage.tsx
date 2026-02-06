
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, ArrowRight, ShieldCheck, Globe, Phone, CreditCard, Briefcase } from 'lucide-react';
import { authService } from '../../services/authService';

interface SignupPageProps {
  onSignup: () => void;
}

const SignupPage: React.FC<SignupPageProps> = ({ onSignup }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    idNo: '',
    email: '',
    password: '',
    role: 'admin' // Default role
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authService.register(formData);
      onSignup(); // This might need to update app state
      navigate('/login'); // Redirect to login after successful registration
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      {/* Left Branding Side */}
      <div className="hidden md:flex md:w-1/3 bg-black p-12 flex-col justify-between text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-2xl">E</div>
            <h1 className="text-2xl font-black tracking-tighter">EduControl</h1>
          </div>

          <h2 className="text-5xl font-black leading-tight mb-6">Empower your educational future.</h2>
          <p className="text-gray-400 font-medium text-lg leading-relaxed">
            Join 2,500+ institutions worldwide using EduControl Pro to streamline operations and enhance student success.
          </p>
        </div>

        <div className="relative z-10">
          <div className="flex flex-col gap-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-gray-900 rounded-lg text-blue-600"><ShieldCheck /></div>
              <div>
                <p className="font-bold">Enterprise Security</p>
                <p className="text-xs text-gray-500">Bank-grade encryption for all records.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-2 bg-gray-900 rounded-lg text-blue-600"><Globe /></div>
              <div>
                <p className="font-bold">Multi-Campus Support</p>
                <p className="text-xs text-gray-500">Manage all your locations in one sync.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
      </div>

      {/* Right Form Side */}
      <div className="flex-1 bg-gray-50 flex items-center justify-center p-6 md:p-12">
        <div className="max-w-xl w-full space-y-8">
          <div>
            <h2 className="text-3xl font-black text-gray-900">Register User</h2>
            <p className="text-gray-500 mt-2 font-medium">Create your account to get started</p>
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 uppercase tracking-widest flex items-center gap-2">
                <User size={12} /> First Name
              </label>
              <input
                required
                type="text"
                name="firstName"
                placeholder="John"
                className="w-full p-4 bg-white border border-gray-300 text-gray-900 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all shadow-sm placeholder:text-gray-400"
                value={formData.firstName}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 uppercase tracking-widest flex items-center gap-2">
                <User size={12} /> Last Name
              </label>
              <input
                required
                type="text"
                name="lastName"
                placeholder="Doe"
                className="w-full p-4 bg-white border border-gray-300 text-gray-900 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all shadow-sm placeholder:text-gray-400"
                value={formData.lastName}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 uppercase tracking-widest flex items-center gap-2">
                <Phone size={12} /> Phone Number
              </label>
              <input
                required
                type="tel"
                name="phone"
                placeholder="+1 234 567 890"
                className="w-full p-4 bg-white border border-gray-300 text-gray-900 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all shadow-sm placeholder:text-gray-400"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 uppercase tracking-widest flex items-center gap-2">
                <CreditCard size={12} /> ID Number
              </label>
              <input
                required
                type="text"
                name="idNo"
                placeholder="ID12345678"
                className="w-full p-4 bg-white border border-gray-300 text-gray-900 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all shadow-sm placeholder:text-gray-400"
                value={formData.idNo}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-[10px] font-bold text-gray-600 uppercase tracking-widest flex items-center gap-2">
                <Mail size={12} /> Email Address
              </label>
              <input
                required
                type="email"
                name="email"
                placeholder="john@example.com"
                className="w-full p-4 bg-white border border-gray-300 text-gray-900 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all shadow-sm placeholder:text-gray-400"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-[10px] font-bold text-gray-600 uppercase tracking-widest flex items-center gap-2">
                <Briefcase size={12} /> Role
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full p-4 bg-white border border-gray-300 text-gray-900 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all shadow-sm"
              >
                <option value="admin">Admin</option>
                <option value="teacher">Teacher</option>
                <option value="parent">Parent</option>
                <option value="clerk">Clerk</option>
                <option value="bus_driver">Bus Driver</option>
              </select>
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-[10px] font-bold text-gray-600 uppercase tracking-widest flex items-center gap-2">
                <Lock size={12} /> Password
              </label>
              <input
                required
                type="password"
                name="password"
                placeholder="Min. 8 characters"
                className="w-full p-4 bg-white border border-gray-300 text-gray-900 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all shadow-sm placeholder:text-gray-400"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <div className="md:col-span-2 space-y-6">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">
                By clicking "Register User", you agree to our <span className="text-blue-600">Terms of Service</span> and <span className="text-blue-600">Privacy Policy</span>.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-5 bg-black text-white rounded-2xl font-black text-sm hover:bg-gray-800 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Registering...' : 'Register User'} <ArrowRight size={20} />
              </button>
            </div>
          </form>

          <div className="text-center pt-4">
            <p className="text-sm text-gray-500 font-medium">
              Already using EduControl?{' '}
              <Link to="/login" className="text-blue-600 font-bold hover:underline">
                Sign in to Console
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
