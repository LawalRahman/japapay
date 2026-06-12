/**
 * @fileoverview Landing.tsx serves the animated promotional overview of AfriPay.
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { Coins, Zap, Shield, FileText, ArrowRight, CheckCircle2 } from 'lucide-react';

export const Landing: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-purple-500/30 selection:text-purple-200">
      {/* HEADER NAVBAR */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              AfriPay Freelance
            </span>
          </div>
          
          <nav className="flex items-center space-x-4">
            <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
              Sign In
            </Link>
            <Link
              to="/register"
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-md shadow-purple-600/10 cursor-pointer"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden py-24 md:py-32">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-700/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-blue-700/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-6 text-center space-y-8 relative z-10">
          <div className="inline-flex items-center space-x-2 bg-purple-950/50 border border-purple-500/20 px-3 py-1 rounded-full text-purple-300 text-xs font-semibold">
            <Coins className="h-3.5 w-3.5 text-purple-400 animate-pulse" />
            <span>Built on Stellar Blockchain Network</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
            Bridging African Talent with{' '}
            <span className="bg-gradient-to-r from-purple-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
              Instant Global Payments
            </span>
          </h1>

          <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Eliminate 15% transaction fees and 5-day bank hold times. Generate professional invoices, fund escrow accounts, and receive funds instantly for under a penny.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/register"
              className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold px-8 py-3 rounded-xl transition-all shadow-lg shadow-purple-600/20 flex items-center justify-center space-x-2 group cursor-pointer"
            >
              <span>Apply as Freelancer</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/register"
              className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 font-semibold px-8 py-3 rounded-xl transition-all flex items-center justify-center"
            >
              <span>Hire African Talent</span>
            </Link>
          </div>
        </div>
      </section>

      {/* VALUE PROP / FEATURES GRID */}
      <section className="max-w-7xl mx-auto px-6 py-20 border-t border-slate-900">
        <div className="text-center max-w-xl mx-auto mb-16 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Why AfriPay Freelance?</h2>
          <p className="text-slate-400 text-sm">Fintech-grade infrastructure powered by next-gen blockchain</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-8 hover:border-purple-500/20 transition-all group">
            <div className="h-12 w-12 bg-purple-950/50 border border-purple-500/20 rounded-xl flex items-center justify-center text-purple-400 mb-6 group-hover:bg-purple-600 group-hover:text-white transition-all">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Instant Settlements</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Payments settle in seconds directly into your wallet. No intermediate holding banks, no transfer limits, no delays.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-8 hover:border-purple-500/20 transition-all group">
            <div className="h-12 w-12 bg-blue-950/50 border border-blue-500/20 rounded-xl flex items-center justify-center text-blue-400 mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">On-Chain Escrows</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Secure contracts protect both parties. Clients lock funds in our decentralized escrow wallet before work starts, and release them once approved.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-8 hover:border-purple-500/20 transition-all group">
            <div className="h-12 w-12 bg-emerald-950/50 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400 mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-all">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Automated Invoicing</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Create and manage professional invoices in seconds. Instantly generate PDF copies and track paid status in real-time through on-chain events.
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-6 py-20 border-t border-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-extrabold text-white leading-tight">
              A frictionless payment workflow built for global scale.
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              AfriPay links traditional invoicing workflows with secure blockchain settlements. No complex crypto knowledge is required:
            </p>
            
            <ul className="space-y-4">
              <li className="flex items-start space-x-3 text-sm">
                <CheckCircle2 className="h-5 w-5 text-purple-400 flex-shrink-0 mt-0.5" />
                <span className="text-slate-300"><strong className="text-white font-semibold">Freelancer bills client:</strong> Create custom invoice with amount in XLM.</span>
              </li>
              <li className="flex items-start space-x-3 text-sm">
                <CheckCircle2 className="h-5 w-5 text-purple-400 flex-shrink-0 mt-0.5" />
                <span className="text-slate-300"><strong className="text-white font-semibold">Client pays via Stellar:</strong> Click pay to submit transaction on-chain via browser extension or simulated faucet.</span>
              </li>
              <li className="flex items-start space-x-3 text-sm">
                <CheckCircle2 className="h-5 w-5 text-purple-400 flex-shrink-0 mt-0.5" />
                <span className="text-slate-300"><strong className="text-white font-semibold">Auto-verification:</strong> Backend checks the transaction hash against the Stellar ledger and syncs dashboards instantly.</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-gradient-to-br from-purple-900/20 to-blue-900/20 border border-slate-800 rounded-3xl p-8 relative">
            <div className="absolute -top-3 -right-3 bg-purple-600 text-white font-bold text-xs px-3 py-1 rounded-full">
              Demo Network
            </div>
            
            <h4 className="text-sm font-bold text-white mb-4">Stellar Testnet Ledger Explorer</h4>
            
            <div className="space-y-3 font-mono text-xs text-slate-400">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-900">
                <span className="text-purple-400">TX Hash:</span> 9f8e7d6c...5a4b3c2d
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-900">
                <span className="text-blue-400">Amount:</span> 450.00 XLM
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-900">
                <span className="text-emerald-400">Memo Text:</span> INV-2026-002
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-900">
                <span className="text-slate-400">Status:</span> <span className="text-emerald-400 font-bold">SUCCESS (On-Chain Confirmed)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 py-8 text-center text-xs text-slate-500">
        &copy; 2026 AfriPay Freelance Platform. Built for the Stellar Hackathon.
      </footer>
    </div>
  );
};
