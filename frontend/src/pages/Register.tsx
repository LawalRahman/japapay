/**
 * @fileoverview Register.tsx renders the client/freelancer registration page using React Hook Form and Zod schema validations.
 */
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2, User, Building, ArrowRight } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  country: z.string().min(2, 'Please enter a country'),
  role: z.enum(['FREELANCER', 'CLIENT']),
  // Client field
  companyName: z.string().optional(),
  // Freelancer fields
  bio: z.string().optional(),
  skillsInput: z.string().optional(),
  walletAddress: z.string().optional(),
  portfolioUrl: z.string().optional(),
}).refine((data) => {
  if (data.role === 'CLIENT' && !data.companyName) {
    return false;
  }
  return true;
}, {
  message: "Company Name is required for clients",
  path: ["companyName"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export const Register: React.FC = () => {
  const { register: signup } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<'FREELANCER' | 'CLIENT'>('FREELANCER');
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'FREELANCER',
    },
  });

  const handleRoleChange = (role: 'FREELANCER' | 'CLIENT') => {
    setSelectedRole(role);
    setValue('role', role);
  };

  const onSubmit = async (data: RegisterForm) => {
    setError(null);
    try {
      // Format skills if any
      const skillsArray = data.skillsInput
        ? data.skillsInput.split(',').map((s) => s.trim()).filter((s) => s.length > 0)
        : [];
      
      const requestData = {
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
        country: data.country,
        companyName: data.companyName,
        bio: data.bio,
        skills: skillsArray,
        walletAddress: data.walletAddress,
        portfolioUrl: data.portfolioUrl,
      };

      const registeredUser = await signup(requestData);
      
      if (registeredUser.role === 'FREELANCER') {
        navigate('/dashboard/freelancer');
      } else {
        navigate('/dashboard/client');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please verify details.');
    }
  };

  return (
    <div className="min-h-screen flex items-stretch bg-slate-900 text-slate-100 font-sans">
      {/* LEFT SIDE - HERO */}
      <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-purple-800 via-purple-900 to-blue-900 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent pointer-events-none" />
        
        <div className="flex items-center space-x-2 relative z-10">
          <span className="text-2xl font-bold bg-gradient-to-r from-purple-300 to-blue-300 bg-clip-text text-transparent">
            AfriPay Freelance
          </span>
        </div>

        <div className="my-auto relative z-10 space-y-6 max-w-sm">
          <h2 className="text-3xl font-extrabold leading-tight text-white">
            Set up your fintech billing profile.
          </h2>
          <p className="text-purple-200 text-xs leading-relaxed">
            Create an account, set up your Stellar wallet credentials, and connect with other users in minutes.
          </p>
        </div>

        <div className="text-xs text-purple-300/60 relative z-10">
          &copy; 2026 AfriPay Freelance. All transactions are settled on the Stellar blockchain.
        </div>
      </div>

      {/* RIGHT SIDE - SCROLLABLE FORM */}
      <div className="flex-1 flex flex-col justify-center items-center py-12 px-6 md:px-12 lg:px-20 bg-slate-950 overflow-y-auto">
        <div className="w-full max-w-lg space-y-8 my-auto animate-fade-in">
          <div>
            <h2 className="text-2xl font-bold text-white">Create an account</h2>
            <p className="text-slate-400 text-xs mt-1">
              Join AfriPay Freelance and receive payments instantly
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-xl">
              {error}
            </div>
          )}

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleRoleChange('FREELANCER')}
              className={`p-3 rounded-xl border flex flex-col items-center space-y-2 transition-all cursor-pointer ${
                selectedRole === 'FREELANCER'
                  ? 'border-purple-600 bg-purple-600/10 text-white font-semibold'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <User className="h-6 w-6" />
              <span className="text-xs">I am a Freelancer</span>
            </button>
            
            <button
              type="button"
              onClick={() => handleRoleChange('CLIENT')}
              className={`p-3 rounded-xl border flex flex-col items-center space-y-2 transition-all cursor-pointer ${
                selectedRole === 'CLIENT'
                  ? 'border-purple-600 bg-purple-600/10 text-white font-semibold'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <Building className="h-6 w-6" />
              <span className="text-xs">I am a Client</span>
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Input fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Abidemi Mensah"
                  {...register('name')}
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm text-white"
                />
                {errors.name && (
                  <span className="text-[10px] text-red-400 mt-1 block">{errors.name.message}</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="abidemi@afripay.com"
                  {...register('email')}
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm text-white"
                />
                {errors.email && (
                  <span className="text-[10px] text-red-400 mt-1 block">{errors.email.message}</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Password (6+ chars)
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register('password')}
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm text-white"
                />
                {errors.password && (
                  <span className="text-[10px] text-red-400 mt-1 block">{errors.password.message}</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  placeholder="Nigeria"
                  {...register('country')}
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm text-white"
                />
                {errors.country && (
                  <span className="text-[10px] text-red-400 mt-1 block">{errors.country.message}</span>
                )}
              </div>
            </div>

            {/* Client Profile Sub Form */}
            {selectedRole === 'CLIENT' && (
              <div className="pt-2 animate-fade-in">
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  placeholder="GlobalTech solutions"
                  {...register('companyName')}
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm text-white"
                />
                {errors.companyName && (
                  <span className="text-[10px] text-red-400 mt-1 block">{errors.companyName.message}</span>
                )}
              </div>
            )}

            {/* Freelancer Profile Sub Form */}
            {selectedRole === 'FREELANCER' && (
              <div className="space-y-4 pt-2 animate-fade-in">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Stellar Wallet Address (PublicKey)
                  </label>
                  <input
                    type="text"
                    placeholder="GA..."
                    {...register('walletAddress')}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm text-white font-mono"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Enter your public Stellar address to receive invoice payments directly.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Skills (comma separated)
                    </label>
                    <input
                      type="text"
                      placeholder="React, NestJS, Stellar SDK"
                      {...register('skillsInput')}
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Portfolio URL
                    </label>
                    <input
                      type="text"
                      placeholder="https://mywork.dev"
                      {...register('portfolioUrl')}
                      className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm text-white"
                    />
                    {errors.portfolioUrl && (
                      <span className="text-[10px] text-red-400 mt-1 block">{errors.portfolioUrl.message}</span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Short Bio
                  </label>
                  <textarea
                    placeholder="Tell clients about your expertise..."
                    rows={2}
                    {...register('bio')}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm text-white"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-2 px-4 rounded-xl text-sm transition-all shadow-lg shadow-purple-600/20 flex items-center justify-center space-x-2 disabled:opacity-50 mt-6 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Registering...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-400 hover:text-purple-300 font-semibold transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
