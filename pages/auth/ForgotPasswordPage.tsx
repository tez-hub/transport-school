
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send, CheckCircle2, ShieldQuestion } from 'lucide-react';
import { authService } from '../../services/authService';

const ForgotPasswordPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await authService.forgotPassword(identifier);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <Link to="/login" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-blue-600 transition-colors mb-8 group">
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Back to Sign In
        </Link>

        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-2xl shadow-gray-200/50">
          {!submitted ? (
            <>
              <div className="mb-8">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
                  <ShieldQuestion size={32} />
                </div>
                <h2 className="text-2xl font-black text-gray-900">Forgot Password?</h2>
                <p className="text-sm text-gray-500 font-medium mt-2">No worries! It happens. Enter your email or phone and we'll send a reset link.</p>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold border-2 border-red-100">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-600 uppercase tracking-widest flex items-center gap-2 px-1">
                    <Mail size={12} className="text-blue-600" /> Account Email or Phone
                  </label>
                  <input
                    required
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="admin@school.edu or 07..."
                    className="w-full p-4 bg-white border border-gray-300 text-gray-900 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all placeholder:text-gray-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-black text-white rounded-2xl font-black text-sm hover:bg-gray-800 transition-all flex items-center justify-center gap-3 shadow-xl shadow-gray-200 disabled:opacity-50"
                >
                  <Send size={18} /> {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={40} />
              </div>
              <h2 className="text-2xl font-black text-gray-900">Check your Inbox</h2>
              <p className="text-sm text-gray-500 font-medium mt-4 leading-relaxed px-4">
                We have sent a recovery link to <span className="text-gray-900 font-bold">{identifier}</span>. Please follow the instructions to reset your password.
              </p>

              <div className="mt-8 pt-8 border-t border-gray-100">
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Didn't receive the email/SMS?</p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-2 text-blue-600 font-bold hover:underline text-sm"
                >
                  Try another email or phone
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
            Need immediate assistance? <span className="text-blue-600">Contact IT Support</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
