/**
 * @fileoverview ClientDashboard.tsx renders expenditures, invoice analytics, and active escrows for hiring users.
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
  TrendingUp,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  Users2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export const ClientDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/analytics');
        setData(res.data);
      } catch (err) {
        console.error('Failed to load client dashboard analytics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-skeleton">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white border border-slate-200 p-6 rounded-2xl h-32 flex flex-col justify-between" />
          ))}
        </div>
        <div className="h-80 bg-white border border-slate-200 rounded-2xl" />
      </div>
    );
  }

  const {
    totalSpent = 0,
    outstandingInvoices = 0,
    completedPayments = 0,
    activeFreelancers = 0,
    monthlySpending = [],
    recentActivity = [],
  } = data || {};

  return (
    <div className="space-y-6 animate-fade-in">
      {/* HEADER SECTION */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Client Center</h2>
          <p className="text-slate-500 text-xs mt-1">Manage freelancer invoices, fund escrow deposits, and check expenditures</p>
        </div>
        <Link
          to="/invoices"
          className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-2 px-4 rounded-xl text-sm transition-all"
        >
          <span>Pay Invoices</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* OVERVIEW CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Total Spent</span>
            <div className="text-2xl font-bold text-slate-900 flex items-baseline space-x-1">
              <span>{totalSpent.toFixed(2)}</span>
              <span className="text-xs font-medium text-slate-400">XLM</span>
            </div>
          </div>
          <div className="h-10 w-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
            <CreditCard className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Outstanding Invoices</span>
            <div className="text-2xl font-bold text-slate-900 flex items-baseline space-x-1">
              <span>{outstandingInvoices.toFixed(2)}</span>
              <span className="text-xs font-medium text-slate-400">XLM</span>
            </div>
          </div>
          <div className="h-10 w-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
            <AlertCircle className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Completed Payments</span>
            <div className="text-2xl font-bold text-slate-900">{completedPayments}</div>
          </div>
          <div className="h-10 w-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Hired Freelancers</span>
            <div className="text-2xl font-bold text-slate-900">{activeFreelancers}</div>
          </div>
          <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
            <Users2 className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* CHART GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recharts chart */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-1.5">
              <TrendingUp className="h-4 w-4 text-purple-600" />
              <span>Spending Trend</span>
            </h3>
            <span className="text-[10px] bg-slate-100 text-slate-500 font-semibold px-2 py-0.5 rounded-full">
              6 Months XLM
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySpending} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#0F172A', color: '#fff', borderRadius: '12px', border: 'none', fontSize: '12px' }} />
                <Area type="monotone" dataKey="amount" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorSpent)" name="Spent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Security Tip Panel */}
        <div className="bg-gradient-to-br from-purple-950 to-indigo-950 text-purple-200 p-6 rounded-2xl shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center space-x-2">
              <ShieldCheck className="h-5 w-5 text-purple-400" />
              <span>Decentralized Escrows</span>
            </h4>
            <p className="text-purple-300/80 text-xs leading-relaxed">
              Secure your projects by funding escrows. Funds are locked securely in the platform Stellar address, and only paid out to the freelancer upon your explicit sign-off.
            </p>
          </div>
          <div className="pt-4 border-t border-purple-800/35">
            <Link to="/invoices" className="text-white text-xs font-semibold hover:underline flex items-center space-x-1">
              <span>View escrow invoices</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* RECENT ACTIVITY */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Recent Invoices & Activity</h3>
          <Link to="/invoices" className="text-xs text-purple-600 hover:text-purple-700 font-semibold flex items-center space-x-0.5">
            <span>Invoice Desk</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-6 py-3">Invoice Number</th>
                <th className="px-6 py-3">Freelancer</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Due Date</th>
                <th className="px-6 py-3">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {recentActivity.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center p-6 text-slate-400">No activity logged.</td>
                </tr>
              ) : (
                recentActivity.map((inv: any) => (
                  <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-mono font-semibold text-slate-900">{inv.invoiceNumber}</td>
                    <td className="px-6 py-4 font-medium">{inv.freelancerName}</td>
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
                    <td className="px-6 py-4 text-slate-400">{inv.dueDate}</td>
                    <td className="px-6 py-4">
                      {inv.hasEscrow ? (
                        <span className="inline-flex items-center space-x-1 text-[10px] text-purple-600 font-bold bg-purple-50 px-2 py-0.5 rounded-full">
                          <span>Escrow:</span>
                          <span className="capitalize">{inv.escrowStatus?.toLowerCase()}</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-semibold bg-slate-100 px-2 py-0.5 rounded-full">
                          Direct
                        </span>
                      )}
                    </td>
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
