import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle2, ArrowLeft, RefreshCw } from 'lucide-react';
import { authService } from '../../services/authService';

const ResetPasswordPage: React.FC = () => {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await authService.resetPassword(token!, newPassword);
            setSuccess(true);
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } catch (err: any) {
            setError(err.message || 'Failed to reset password. Token may be invalid or expired.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-white p-10 rounded-[3rem] border-8 border-black shadow-[16px_16px_0_0_#000] text-center">
                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-black">
                        <CheckCircle2 size={40} />
                    </div>
                    <h2 className="text-3xl font-black text-gray-900 mb-4">Password Reset!</h2>
                    <p className="text-gray-500 font-bold mb-8">
                        Your password has been successfully updated. Redirecting you to the magic entrance...
                    </p>
                    <Link
                        to="/login"
                        className="inline-block px-8 py-4 bg-blue-600 text-white rounded-[2rem] border-4 border-black font-black hover:bg-black transition-all"
                    >
                        Go to Login Now
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-6 paper-grid">
            <div className="max-w-md w-full">
                <Link to="/login" className="inline-flex items-center gap-2 text-sm font-black text-gray-500 hover:text-blue-600 mb-10 group transition-colors uppercase tracking-widest">
                    <ArrowLeft size={18} className="group-hover:-translate-x-2 transition-transform" /> Back to Login
                </Link>

                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-purple-600 rounded-[2rem] mb-6 border-4 border-black shadow-[8px_8px_0_0_#000] -rotate-6">
                        <RefreshCw size={40} className="text-white" />
                    </div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tight">New Secret Code</h1>
                    <p className="text-gray-500 mt-2 text-lg font-bold">Choose a strong magic spell!</p>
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
                                <Lock size={14} className="text-blue-600" /> New Secret Code
                            </label>
                            <div className="relative">
                                <input
                                    required
                                    type={showPassword ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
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

                        <div className="space-y-2">
                            <label className="text-xs font-black text-black uppercase tracking-widest flex items-center gap-2 px-1">
                                <Lock size={14} className="text-blue-600" /> Confirm Code
                            </label>
                            <input
                                required
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full p-5 bg-gray-50 border-4 border-black text-gray-900 rounded-[2rem] text-sm font-bold focus:ring-8 focus:ring-blue-100 outline-none transition-all placeholder:text-gray-400"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-6 bg-purple-600 text-white rounded-[2rem] border-4 border-black font-black text-lg hover:bg-black transition-all transform active:scale-[0.95] shadow-[8px_8px_0_0_#000] flex items-center justify-center gap-3 bouncy-btn disabled:opacity-50"
                        >
                            {loading ? 'Changing...' : 'Reset Secret Code'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordPage;
