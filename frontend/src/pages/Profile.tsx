/**
 * @fileoverview Profile.tsx manages and updates the user's personal profile and blockchain configuration settings.
 */
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { Loader2, Save, User, Wallet, Briefcase } from 'lucide-react';

export const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Set default values from logged user details
  const getDefaults = () => {
    if (!user) return {};
    
    const defaults: any = {
      name: user.name,
      country: user.country,
    };

    if (user.role === 'FREELANCER') {
      defaults.bio = user.profile?.bio || '';
      defaults.skillsInput = user.profile?.skills?.join(', ') || '';
      defaults.walletAddress = user.profile?.walletAddress || '';
      defaults.portfolioUrl = user.profile?.portfolioUrl || '';
    } else if (user.role === 'CLIENT') {
      defaults.companyName = user.profile?.companyName || '';
    }

    return defaults;
  };

  const { register, handleSubmit } = useForm({
    defaultValues: getDefaults(),
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    setSuccess(false);
    try {
      const skillsArray = data.skillsInput
        ? data.skillsInput.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0)
        : [];
      
      const payload: any = {
        name: data.name,
        country: data.country,
        companyName: data.companyName,
        bio: data.bio,
        skills: skillsArray,
        walletAddress: data.walletAddress,
        portfolioUrl: data.portfolioUrl,
      };

      const res = await api.patch('/users/profile', payload);
      
      // Update local storage/context user state
      updateUser(res.data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert('Failed to update profile settings.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in relative z-20">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Profile Settings</h2>
        <p className="text-slate-500 text-xs mt-1">Configure your personal and blockchain billing credentials</p>
      </div>

      {success && (
        <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-2xl">
          Profile settings successfully updated and saved.
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
        {/* Core user credentials */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-950 flex items-center space-x-2 border-b border-slate-100 pb-2">
            <User className="h-4.5 w-4.5 text-purple-600" />
            <span>Account Details</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
              <input
                type="text"
                required
                {...register('name')}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Country</label>
              <input
                type="text"
                required
                {...register('country')}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm"
              />
            </div>
          </div>
        </div>

        {/* Client details form */}
        {user.role === 'CLIENT' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-950 flex items-center space-x-2 border-b border-slate-100 pb-2">
              <Briefcase className="h-4.5 w-4.5 text-purple-600" />
              <span>Company Information</span>
            </h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Company Name</label>
              <input
                type="text"
                required
                {...register('companyName')}
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm"
              />
            </div>
          </div>
        )}

        {/* Freelancer details form */}
        {user.role === 'FREELANCER' && (
          <div className="space-y-4">
            {/* Blockchain settings */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-950 flex items-center space-x-2 border-b border-slate-100 pb-2">
                <Wallet className="h-4.5 w-4.5 text-purple-600" />
                <span>Blockchain Payout Address</span>
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Stellar Public Address</label>
                <input
                  type="text"
                  required
                  placeholder="G..."
                  {...register('walletAddress')}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm font-mono"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  XLM direct invoice payments and escrow releases will be routed directly to this address.
                </p>
              </div>
            </div>

            {/* Profile fields */}
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-bold text-slate-950 flex items-center space-x-2 border-b border-slate-100 pb-2">
                <Briefcase className="h-4.5 w-4.5 text-purple-600" />
                <span>Professional Bio</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Skills (comma separated)</label>
                  <input
                    type="text"
                    {...register('skillsInput')}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Portfolio Link</label>
                  <input
                    type="url"
                    {...register('portfolioUrl')}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Introduction Bio</label>
                <textarea
                  rows={3}
                  {...register('bio')}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm"
                />
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-all shadow-md shadow-purple-600/10 flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Saving changes...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>Save settings</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
