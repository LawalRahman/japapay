/**
 * @fileoverview FreelancerDashboard.tsx displays freelancer revenue statistics, payout addresses, and system notifications.
 */
import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { Link } from 'react-router-dom';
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
  Coins,
  Clock,
  CheckCircle,
  Users,
  Plus,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';

export const FreelancerDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/analytics');
        setData(res.data);
      } catch (err) {
        console.error('Failed to load freelancer dashboard analytics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-skeleton">
        {/* Skeleton grid cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white border border-slate-200 p-6 rounded-2xl h-32 flex flex-col justify-between">
              <div className="h-4 w-24 bg-slate-200 rounded" />
              <div className="h-8 w-16 bg-slate-200 rounded mt-2" />
            </div>
          ))}
        </div>
        
        {/* Skeleton chart */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 h-80 flex items-center justify-center">
          <div className="text-slate-400 text-xs">Loading analytics...</div>
        </div>
      </div>
    );
  }

  const {
    totalEarnings = 0,
    pendingPayments = 0,
    completedPayments = 0,
    activeClients = 0,
    monthlyEarnings = [],
    recentInvoices = [],
  } = data || {};

  return (
    <div className="space-y-6 animate-fade-in">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Freelancer Hub</h2>
          <p className="text-slate-500 text-xs mt-1">Review your Stellar earnings, invoices, and client billing histories</p>
        </div>
        <Link
          to="/invoices"
          className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-2 px-4 rounded-xl text-sm transition-all shadow-md shadow-purple-600/10 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Create Invoice</span>
        </Link>
      </div>

      {/* OVERVIEW CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Card 1 */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Total Earnings</span>
            <div className="text-2xl font-bold text-slate-900 flex items-baseline space-x-1">
              <span>{totalEarnings.toFixed(2)}</span>
              <span className="text-xs font-medium text-slate-400">XLM</span>
            </div>
          </div>
          <div className="h-10 w-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
            <Coins className="h-5 w-5" />
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Pending Payments</span>
            <div className="text-2xl font-bold text-slate-900 flex items-baseline space-x-1">
              <span>{pendingPayments.toFixed(2)}</span>
              <span className="text-xs font-medium text-slate-400">XLM</span>
            </div>
          </div>
          <div className="h-10 w-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Completed Payments</span>
            <div className="text-2xl font-bold text-slate-900">{completedPayments}</div>
          </div>
          <div className="h-10 w-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
            <CheckCircle className="h-5 w-5" />
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Active Clients</span>
            <div className="text-2xl font-bold text-slate-900">{activeClients}</div>
          </div>
          <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
            <Users className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* CHART & RECENT INVOICES TAB */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Earnings Chart Card */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-1.5">
              <TrendingUp className="h-4 w-4 text-purple-600" />
              <span>Earnings Trend</span>
            </h3>
            <span className="text-[10px] bg-slate-100 text-slate-500 font-semibold px-2 py-0.5 rounded-full">
              6 Months XLM
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyEarnings} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#0F172A', color: '#fff', borderRadius: '12px', border: 'none', fontSize: '12px' }} />
                <Area type="monotone" dataKey="amount" stroke="#7c3aed" strokeWidth={2} fillOpacity={1} fill="url(#colorEarnings)" name="Earnings" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Small Tips Panel */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-slate-200 p-6 rounded-2xl shadow-md flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-white mb-2">Withdraw Instantly</h4>
            <p className="text-slate-400 text-xs leading-relaxed">
              Your payments land directly in your Stellar account without platform hold.
            </p>
            <div className="bg-slate-800/60 border border-slate-700/40 rounded-xl p-3 mt-4 space-y-2">
              <div className="text-[10px] text-slate-400">YOUR WALLET ADDRESS</div>
              <div className="text-[11px] font-mono break-all text-purple-300">
                {localStorage.getItem('afripay_user')
                  ? JSON.parse(localStorage.getItem('afripay_user')!).profile?.walletAddress || 'Not configured in Settings'
                  : 'N/A'}
              </div>
            </div>
          </div>
          <div className="pt-4 text-[10px] text-slate-500">
            Powered by Stellar Horizon API
          </div>
        </div>
      </div>

      {/* RECENT TRANSACTIONS TABLE */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Recent Invoices</h3>
          <Link to="/invoices" className="text-xs text-purple-600 hover:text-purple-700 font-semibold flex items-center space-x-0.5">
            <span>View All</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-6 py-3">Invoice Number</th>
                <th className="px-6 py-3">Client</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {recentInvoices.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center p-6 text-slate-400">No recent invoices found.</td>
                </tr>
              ) : (
                recentInvoices.map((inv: any) => (
                  <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-mono font-semibold text-slate-900">{inv.invoiceNumber}</td>
                    <td className="px-6 py-4 font-medium">{inv.clientName}</td>
                    <td className="px-6 py-4 font-bold">{inv.amount} {inv.currency}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        inv.status === 'PAID'
                          ? 'bg-emerald-50 text-emerald-700'
                          : inv.status === 'SENT'
                          ? 'bg-blue-50 text-blue-700'
                          : inv.status === 'CANCELLED'
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-amber-50 text-amber-700'
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400">{inv.date}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
