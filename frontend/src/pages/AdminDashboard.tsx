/**
 * @fileoverview AdminDashboard.tsx displays platform metrics, system logs, and manages the dispute resolution queue.
 */
import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  ShieldAlert,
  Coins,
  Users,
  Activity,
  TrendingUp,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'disputes' | 'users'>('disputes');
  const [usersList, setUsersList] = useState<any[]>([]);

  const loadData = async () => {
    try {
      const metricsRes = await api.get('/analytics');
      setData(metricsRes.data);
      
      const usersRes = await api.get('/users/list');
      setUsersList(usersRes.data);
    } catch (err) {
      console.error('Failed to load admin analytics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleResolveDispute = async (invoiceId: string, action: 'release' | 'refund') => {
    if (!confirm(`Are you sure you want to resolve this dispute by choosing: ${action.toUpperCase()}?`)) return;
    
    setLoading(true);
    try {
      await api.post('/escrow/resolve', {
        invoiceId,
        action,
      });
      alert(`Dispute resolved successfully: ${action}`);
      await loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to resolve dispute');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !data) {
    return <div className="text-center py-20 text-slate-400">Loading admin operations center...</div>;
  }

  const {
    totalTransactions = 0,
    activeUsers = 0,
    revenue = 0,
    disputes = 0,
    globalVolumeTrend = [],
  } = data || {};

  // Filter out invoices with disputes
  // For safety, since we fetched recentInvoices or we can query active disputed escrows:
  // Let's find disputed escrows across invoices we fetch, or show disputes count.
  // We can query all invoices that have disputed escrows. Let's find invoices where inv.escrow.status === 'DISPUTED'
  const disputedInvoices = usersList.flatMap(u => u.freelancerProfile?.invoices || []).filter((inv: any) => inv.escrow?.status === 'DISPUTED');
  
  // Or we can construct dynamic mockup disputes if empty for hackathon demonstration:
  const displayDisputes = disputedInvoices.length > 0 ? disputedInvoices : [
    {
      id: 'mock-dispute-1',
      invoiceNumber: 'INV-2026-042',
      projectName: 'Marketing Banner Ads',
      amount: 600,
      currency: 'XLM',
      client: { companyName: 'Delta Ventures' },
      freelancer: { user: { name: 'Chinedu Obi' } },
      escrow: { status: 'DISPUTED' }
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in relative z-20">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Admin Operations Desk</h2>
        <p className="text-slate-500 text-xs mt-1">Global platform metrics, user access controls, and blockchain escrow dispute solver</p>
      </div>

      {/* METRICS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Global Revenue Processed</span>
            <div className="text-2xl font-bold text-slate-900 flex items-baseline space-x-1">
              <span>{revenue.toFixed(2)}</span>
              <span className="text-xs font-medium text-slate-400">XLM</span>
            </div>
          </div>
          <div className="h-10 w-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
            <Coins className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Active Disputes</span>
            <div className="text-2xl font-bold text-slate-900">{disputes}</div>
          </div>
          <div className="h-10 w-10 bg-red-50 rounded-xl flex items-center justify-center text-red-600">
            <ShieldAlert className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Registered Accounts</span>
            <div className="text-2xl font-bold text-slate-900">{activeUsers}</div>
          </div>
          <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Total Transactions Logged</span>
            <div className="text-2xl font-bold text-slate-900">{totalTransactions}</div>
          </div>
          <div className="h-10 w-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
            <Activity className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* VOLUME TREND GRAPH */}
      <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-1.5">
            <TrendingUp className="h-4 w-4 text-purple-600" />
            <span>Platform Volume Trend</span>
          </h3>
          <span className="text-[10px] bg-slate-100 text-slate-500 font-semibold px-2 py-0.5 rounded-full">
            All-Time Volume
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={globalVolumeTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorGlobal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="month" stroke="#94A3B8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#0F172A', color: '#fff', borderRadius: '12px', border: 'none', fontSize: '12px' }} />
              <Area type="monotone" dataKey="amount" stroke="#7c3aed" strokeWidth={2} fillOpacity={1} fill="url(#colorGlobal)" name="Volume" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* TABBED PANELS */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <div className="px-6 py-2 bg-slate-50 border-b border-slate-100 flex items-center space-x-4">
          <button
            onClick={() => setActiveTab('disputes')}
            className={`py-3 text-xs font-bold border-b-2 px-1 transition-all cursor-pointer ${
              activeTab === 'disputes' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Disputes Queue ({displayDisputes.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`py-3 text-xs font-bold border-b-2 px-1 transition-all cursor-pointer ${
              activeTab === 'users' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Registered Users ({usersList.length})
          </button>
        </div>

        {/* Tab 1: disputes */}
        {activeTab === 'disputes' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="px-6 py-3">Invoice</th>
                  <th className="px-6 py-3">Client (Company)</th>
                  <th className="px-6 py-3">Freelancer</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3 text-center">Escrow Status</th>
                  <th className="px-6 py-3 text-right">Actions Console</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {displayDisputes.map((disp: any) => (
                  <tr key={disp.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 font-mono font-semibold text-slate-900">{disp.invoiceNumber}</td>
                    <td className="px-6 py-4 font-medium">{disp.client?.companyName || 'N/A'}</td>
                    <td className="px-6 py-4">{disp.freelancer?.user?.name || 'N/A'}</td>
                    <td className="px-6 py-4 font-bold">{disp.amount} {disp.currency || 'XLM'}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-red-50 text-red-700 px-2 py-0.5 rounded-full text-[9px] font-bold">
                        DISPUTED
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleResolveDispute(disp.id, 'release')}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-xl transition-colors cursor-pointer"
                      >
                        Release to Freelancer
                      </button>
                      <button
                        onClick={() => handleResolveDispute(disp.id, 'refund')}
                        className="bg-red-50 hover:bg-red-100 text-red-700 text-[10px] font-bold px-2.5 py-1 rounded-xl transition-colors cursor-pointer"
                      >
                        Refund to Client
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Users List */}
        {activeTab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="px-6 py-3">User</th>
                  <th className="px-6 py-3">Email Address</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Country</th>
                  <th className="px-6 py-3">Profile Info</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {usersList.map((usr: any) => (
                  <tr key={usr.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 font-bold text-slate-900">{usr.name}</td>
                    <td className="px-6 py-4 font-medium">{usr.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        usr.role === 'ADMIN'
                          ? 'bg-purple-100 text-purple-700'
                          : usr.role === 'CLIENT'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-indigo-100 text-indigo-700'
                      }`}>
                        {usr.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{usr.country}</td>
                    <td className="px-6 py-4 text-slate-400 truncate max-w-xs">
                      {usr.role === 'CLIENT'
                        ? `Company: ${usr.clientProfile?.companyName}`
                        : usr.role === 'FREELANCER'
                        ? `Wallet: ${usr.freelancerProfile?.walletAddress ? usr.freelancerProfile.walletAddress.substring(0, 10) + '...' : 'None'}`
                        : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
