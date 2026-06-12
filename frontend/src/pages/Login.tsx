/**
 * @fileoverview Login.tsx renders the Zod-validated authentication page.
 */
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2, ArrowRight } from 'lucide-react';

// Form validation schema
const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setError(null);
    try {
      const loggedUser = await login(data.email, data.password);
      if (loggedUser.role === 'FREELANCER') {
        navigate('/dashboard/freelancer');
      } else if (loggedUser.role === 'CLIENT') {
        navigate('/dashboard/client');
      } else {
        navigate('/dashboard/admin');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="min-h-screen flex items-stretch bg-slate-900 text-slate-100 font-sans">
      {/* LEFT SIDE CARD GRID - FINTECH INTRO */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-purple-800 via-purple-900 to-blue-900 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent pointer-events-none" />
        
        {/* Branding */}
        <div className="flex items-center space-x-2 relative z-10">
          <span className="text-2xl font-bold bg-gradient-to-r from-purple-300 to-blue-300 bg-clip-text text-transparent">
            AfriPay Freelance
          </span>
        </div>

        {/* Hero text */}
        <div className="max-w-md my-auto relative z-10 space-y-6">
          <h2 className="text-4xl font-extrabold leading-tight text-white">
            Receive international payments instantly.
          </h2>
          <p className="text-purple-200 text-sm leading-relaxed">
            AfriPay connects African freelance talent with international clients using the speed, security, and low cost of the Stellar blockchain.
          </p>
          <div className="flex space-x-8 pt-4">
            <div>
              <div className="text-2xl font-bold text-white">0s</div>
              <div className="text-xs text-purple-300">Settlement Time</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">&lt; $0.01</div>
              <div className="text-xs text-purple-300">Transaction Fee</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">100%</div>
              <div className="text-xs text-purple-300">On-Chain Escrows</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-xs text-purple-300/60 relative z-10">
          &copy; 2026 AfriPay Freelance. Securely settled on the Stellar blockchain network.
        </div>
      </div>

      {/* RIGHT SIDE - FORM CARD */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 md:px-12 lg:px-20 bg-slate-950">
        <div className="w-full max-w-md space-y-8 animate-fade-in">
          <div>
            <h2 className="text-2xl font-bold text-white">Welcome back</h2>
            <p className="text-slate-400 text-xs mt-1">
              Enter your credentials to access your AfriPay account
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                {...register('email')}
                className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm text-white placeholder-slate-500"
              />
              {errors.email && (
                <span className="text-[10px] text-red-400 mt-1 block">{errors.email.message}</span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                {...register('password')}
                className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm text-white placeholder-slate-500"
              />
              {errors.password && (
                <span className="text-[10px] text-red-400 mt-1 block">{errors.password.message}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-2 px-4 rounded-xl text-sm transition-all shadow-lg shadow-purple-600/20 flex items-center justify-center space-x-2 disabled:opacity-50 mt-6 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-purple-400 hover:text-purple-300 font-semibold transition-colors">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
