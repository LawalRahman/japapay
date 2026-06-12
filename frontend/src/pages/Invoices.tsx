/**
 * @fileoverview Invoices.tsx displays billing records, invoice creation forms, and handles Stellar network payment requests.
 */
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { submitSimulatedPayment } from '../utils/stellar';
import {
  FileSpreadsheet,
  Plus,
  X,
  Loader2,
  FileText,
  Download,
  Wallet,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';

export const Invoices: React.FC = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  
  // Drawer/Modal Triggers
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isEscrowModalOpen, setIsEscrowModalOpen] = useState(false);
  
  // Payment Processing Logs
  const [paymentLogs, setPaymentLogs] = useState<string[]>([]);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [txHash, setTxHash] = useState('');

  // Form hooks
  const { register, handleSubmit, reset } = useForm();

  // Load Invoices & Contacts
  const loadData = async () => {
    try {
      const invRes = await api.get('/invoices');
      setInvoices(invRes.data);
      
      if (user?.role === 'FREELANCER') {
        const contactRes = await api.get('/messages/contacts');
        setContacts(contactRes.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  // Create Invoice Submit
  const onCreateSubmit = async (data: any) => {
    try {
      setLoading(true);
      await api.post('/invoices', {
        invoiceNumber: data.invoiceNumber,
        clientId: data.clientId,
        projectName: data.projectName,
        description: data.description,
        amount: parseFloat(data.amount),
        dueDate: new Date(data.dueDate).toISOString(),
        currency: 'XLM',
      });
      setIsCreateOpen(false);
      reset();
      await loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create invoice');
    } finally {
      setLoading(false);
    }
  };

  // Direct Stellar Payment Flow (Simulated or real testnet)
  const handleDirectPayment = async () => {
    if (!selectedInvoice) return;
    setIsProcessingPayment(true);
    setPaymentLogs([]);
    setTxHash('');

    try {
      const destinationWallet = selectedInvoice.freelancer.walletAddress;
      if (!destinationWallet) {
        throw new Error('Freelancer Stellar wallet address is not configured.');
      }

      // Execute on-chain transaction
      const result = await submitSimulatedPayment(
        destinationWallet,
        selectedInvoice.amount,
        selectedInvoice.invoiceNumber,
        (msg) => setPaymentLogs((prev) => [...prev, msg]),
      );

      setTxHash(result.hash);
      setPaymentLogs((prev) => [...prev, 'Verifying payment with AfriPay backend...']);

      // Call API to verify transaction
      await api.post('/payments/verify', {
        transactionHash: result.hash,
        invoiceId: selectedInvoice.id,
      });

      setPaymentLogs((prev) => [...prev, 'Payment successfully settled and database synchronized!']);
      
      // Reload invoices
      await loadData();
      
      // Update local state details if modal active
      const updated = await api.get(`/invoices/${selectedInvoice.id}`);
      setSelectedInvoice(updated.data);

    } catch (err: any) {
      setPaymentLogs((prev) => [...prev, `Error: ${err.message || 'Payment failed'}`]);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Escrow Funding Flow
  const handleEscrowFunding = async () => {
    if (!selectedInvoice) return;
    setIsProcessingPayment(true);
    setPaymentLogs([]);
    setTxHash('');

    try {
      // 1. Get escrow platform address
      const escrowAddrRes = await api.get('/escrow/address');
      const platformEscrowWallet = escrowAddrRes.data.address;

      setPaymentLogs((prev) => [...prev, `Retrieved platform escrow wallet: ${platformEscrowWallet.substring(0, 10)}...`]);

      // 2. Submit on-chain payment to escrow wallet
      const result = await submitSimulatedPayment(
        platformEscrowWallet,
        selectedInvoice.amount,
        selectedInvoice.invoiceNumber,
        (msg) => setPaymentLogs((prev) => [...prev, msg]),
      );

      setTxHash(result.hash);
      setPaymentLogs((prev) => [...prev, 'Registering escrow deposit with AfriPay backend...']);

      // 3. Register escrow in database
      await api.post('/escrow/create', {
        transactionHash: result.hash,
        invoiceId: selectedInvoice.id,
      });

      setPaymentLogs((prev) => [...prev, 'Escrow secured! Funds locked in contract and visible on ledger.']);
      
      await loadData();
      const updated = await api.get(`/invoices/${selectedInvoice.id}`);
      setSelectedInvoice(updated.data);

    } catch (err: any) {
      setPaymentLogs((prev) => [...prev, `Error: ${err.message || 'Escrow deposit failed'}`]);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Escrow Release Flow
  const handleReleaseEscrow = async () => {
    if (!selectedInvoice) return;
    if (!confirm('Are you sure you want to approve this work and release locked escrow funds to the freelancer? This action is irreversible.')) return;
    
    setLoading(true);
    try {
      await api.post('/escrow/release', {
        invoiceId: selectedInvoice.id,
      });
      alert('Escrow released successfully! The freelancer has been paid on-chain.');
      await loadData();
      const updated = await api.get(`/invoices/${selectedInvoice.id}`);
      setSelectedInvoice(updated.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to release escrow');
    } finally {
      setLoading(false);
    }
  };

  // Escrow Dispute Flow
  const handleDisputeEscrow = async () => {
    if (!selectedInvoice) return;
    if (!confirm('Do you want to flag this project as in dispute? AfriPay admins will review conversation logs and deliverables.')) return;

    setLoading(true);
    try {
      await api.post('/escrow/dispute', {
        invoiceId: selectedInvoice.id,
      });
      alert('Dispute raised. Escrow funds remain locked.');
      await loadData();
      const updated = await api.get(`/invoices/${selectedInvoice.id}`);
      setSelectedInvoice(updated.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to file dispute');
    } finally {
      setLoading(false);
    }
  };

  // PDF Download Trigger
  const downloadPdf = async (id: string, num: string) => {
    try {
      const response = await api.get(`/invoices/${id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `invoice-${num}.pdf`;
      link.click();
    } catch (err) {
      alert('Failed to generate PDF document');
    }
  };

  if (loading && invoices.length === 0) {
    return <div className="text-center py-20 text-slate-400">Loading invoice logs...</div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in relative z-20">
      {/* INVOICES LIST MODULE */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <FileSpreadsheet className="h-5 w-5 text-purple-600" />
            <span>Billing Records</span>
          </h3>
          
          {user?.role === 'FREELANCER' && (
            <button
              onClick={() => setIsCreateOpen(true)}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold py-1.5 px-3 rounded-xl text-xs shadow-md shadow-purple-600/10 hover:from-purple-700 hover:to-blue-700 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>New Invoice</span>
            </button>
          )}
        </div>

        {/* Invoice Cards list */}
        <div className="space-y-3">
          {invoices.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-400 text-xs">
              No invoice records found. Create one to get started.
            </div>
          ) : (
            invoices.map((inv) => (
              <div
                key={inv.id}
                onClick={() => setSelectedInvoice(inv)}
                className={`bg-white border p-5 rounded-2xl shadow-sm hover:shadow-md cursor-pointer transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  selectedInvoice?.id === inv.id ? 'border-purple-600 ring-2 ring-purple-600/15' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start space-x-4">
                  <div className="h-10 w-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-mono font-bold text-slate-900 text-sm">{inv.invoiceNumber}</div>
                    <div className="text-xs text-slate-500 font-semibold">{inv.projectName}</div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Due: {new Date(inv.dueDate).toLocaleDateString()} &bull;{' '}
                      {user?.role === 'FREELANCER' ? `Client: ${inv.client.companyName}` : `Freelancer: ${inv.freelancer.user.name}`}
                    </div>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                  <div className="text-sm font-bold text-slate-950">
                    {inv.amount.toFixed(2)} {inv.currency}
                  </div>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold ${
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
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* INVOICE DETAILS PANEL */}
      <div className="lg:col-span-1">
        {selectedInvoice ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-md space-y-6 sticky top-6 animate-fade-in">
            {/* Header info */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Invoice Details</span>
                <h3 className="font-mono font-bold text-slate-900 text-lg">{selectedInvoice.invoiceNumber}</h3>
              </div>
              <button
                onClick={() => downloadPdf(selectedInvoice.id, selectedInvoice.invoiceNumber)}
                className="p-2 border border-slate-200 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors"
                title="Download PDF"
              >
                <Download className="h-4 w-4" />
              </button>
            </div>

            {/* Parties info */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">From:</span>
                <div className="font-bold text-slate-800 mt-0.5">{selectedInvoice.freelancer.user.name}</div>
                <div className="text-[10px] text-slate-500">{selectedInvoice.freelancer.user.country}</div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">To:</span>
                <div className="font-bold text-slate-800 mt-0.5">{selectedInvoice.client.companyName}</div>
                <div className="text-[10px] text-slate-500">{selectedInvoice.client.user.name}</div>
              </div>
            </div>

            {/* Project description */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Scope & Description:</span>
              <h4 className="text-xs font-bold text-slate-900">{selectedInvoice.projectName}</h4>
              <p className="text-slate-500 text-xs leading-relaxed">{selectedInvoice.description || 'No description provided.'}</p>
            </div>

            {/* Bill values */}
            <div className="bg-slate-50 rounded-2xl p-4 flex justify-between items-center border border-slate-100">
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-400 font-bold uppercase">Total Due:</span>
                <div className="text-xl font-bold text-slate-950">{selectedInvoice.amount.toFixed(2)} {selectedInvoice.currency}</div>
              </div>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold ${
                selectedInvoice.status === 'PAID'
                  ? 'bg-emerald-50 text-emerald-700'
                  : selectedInvoice.status === 'SENT'
                  ? 'bg-blue-50 text-blue-700'
                  : 'bg-amber-50 text-amber-700'
              }`}>
                {selectedInvoice.status}
              </span>
            </div>

            {/* Blockchain Escrow Details */}
            {selectedInvoice.escrow && (
              <div className="bg-purple-50/50 border border-purple-100 rounded-2xl p-4 space-y-2">
                <div className="flex items-center space-x-1.5 text-xs text-purple-800 font-bold">
                  <ShieldAlert className="h-4 w-4 text-purple-600" />
                  <span>On-Chain Escrow Locked</span>
                </div>
                <div className="text-[10px] text-purple-600 flex justify-between">
                  <span>Status:</span>
                  <span className="font-bold uppercase">{selectedInvoice.escrow.status}</span>
                </div>
                <div className="text-[9px] text-slate-400 truncate font-mono">
                  Escrow Address: {selectedInvoice.escrow.escrowWallet}
                </div>
              </div>
            )}

            {/* ACTIONS PANELS FOR ROLES */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              {/* If Client and SENT: Payment Buttons */}
              {user?.role === 'CLIENT' && selectedInvoice.status === 'SENT' && !selectedInvoice.escrow && (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setIsPayModalOpen(true)}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-2 px-3 rounded-xl text-xs transition-all flex items-center justify-center space-x-1 shadow-md shadow-purple-600/10 cursor-pointer"
                  >
                    <Wallet className="h-3.5 w-3.5" />
                    <span>Pay Direct</span>
                  </button>
                  <button
                    onClick={() => setIsEscrowModalOpen(true)}
                    className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 font-semibold py-2 px-3 rounded-xl text-xs transition-all flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-purple-400" />
                    <span>Fund Escrow</span>
                  </button>
                </div>
              )}

              {/* If Client and ESCROW FUNDED: Release & Dispute Buttons */}
              {user?.role === 'CLIENT' && selectedInvoice.escrow && (selectedInvoice.escrow.status === 'FUNDED' || selectedInvoice.escrow.status === 'IN_PROGRESS') && (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleReleaseEscrow}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-3 rounded-xl text-xs transition-colors flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <span>Approve & Release</span>
                  </button>
                  <button
                    onClick={handleDisputeEscrow}
                    className="bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-semibold py-2 px-3 rounded-xl text-xs transition-colors flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <span>Raise Dispute</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center text-slate-400 text-xs hidden lg:block sticky top-6">
            Select an invoice to review details and execute payments.
          </div>
        )}
      </div>

      {/* CREATE INVOICE DRAWER */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-sm p-4" onClick={() => setIsCreateOpen(false)}>
          <div className="bg-white h-full w-full max-w-md p-6 shadow-2xl overflow-y-auto animate-fade-in flex flex-col justify-between" onClick={(e) => e.stopPropagation()}>
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-base font-bold text-slate-900">Generate New Invoice</h3>
                <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-50 rounded-lg">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onCreateSubmit)} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Invoice Number</label>
                  <input
                    type="text"
                    required
                    placeholder="INV-2026-001"
                    {...register('invoiceNumber')}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Select Client</label>
                  <select
                    required
                    {...register('clientId')}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm bg-white"
                  >
                    <option value="">Choose client...</option>
                    {contacts.map((c) => (
                      <option key={c.id} value={c.clientProfile?.id}>
                        {c.clientProfile?.companyName} ({c.name})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Project Name</label>
                  <input
                    type="text"
                    required
                    placeholder="API Development"
                    {...register('projectName')}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Scope description</label>
                  <textarea
                    placeholder="Describe deliverables..."
                    rows={3}
                    {...register('description')}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Amount (XLM)</label>
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="350.00"
                      {...register('amount')}
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Due Date</label>
                    <input
                      type="date"
                      required
                      {...register('dueDate')}
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-2 px-4 rounded-xl text-sm transition-all shadow-md shadow-purple-600/10 cursor-pointer"
                >
                  Create & Send Invoice
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* DIRECT PAYMENT WIZARD MODAL */}
      {isPayModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl animate-fade-in space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <Wallet className="h-5 w-5 text-purple-600" />
                <span>Stellar Direct Payment</span>
              </h3>
              <button
                onClick={() => { if (!isProcessingPayment) setIsPayModalOpen(false); }}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-50 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between border-b border-slate-50 py-1">
                <span className="text-slate-500">Invoice:</span>
                <span className="font-mono font-bold text-slate-900">{selectedInvoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 py-1">
                <span className="text-slate-500">Destination Address:</span>
                <span className="font-mono truncate w-40 text-slate-900" title={selectedInvoice.freelancer.walletAddress}>
                  {selectedInvoice.freelancer.walletAddress}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-50 py-1">
                <span className="text-slate-500">Amount Due:</span>
                <span className="font-bold text-slate-900">{selectedInvoice.amount} XLM</span>
              </div>
            </div>

            {/* Logs Area */}
            {paymentLogs.length > 0 && (
              <div className="bg-slate-950 text-slate-300 font-mono text-[10px] p-4 rounded-2xl max-h-40 overflow-y-auto space-y-1.5 border border-slate-900">
                {paymentLogs.map((log, index) => (
                  <div key={index} className="flex items-start space-x-1">
                    <span className="text-purple-400">&gt;</span>
                    <span className="break-all">{log}</span>
                  </div>
                ))}
              </div>
            )}

            {txHash && (
              <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl space-y-1 text-center text-xs">
                <div className="text-emerald-800 font-bold">Transaction Submitted!</div>
                <a
                  href={`https://stellar.expert/explorer/testnet/tx/${txHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-purple-600 hover:underline break-all block text-[10px] font-mono"
                >
                  Explorer Link: {txHash.substring(0, 16)}...
                </a>
              </div>
            )}

            <div className="pt-2">
              <button
                onClick={handleDirectPayment}
                disabled={isProcessingPayment}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-all shadow-md shadow-purple-600/10 flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
              >
                {isProcessingPayment ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Processing on Stellar...</span>
                  </>
                ) : txHash ? (
                  <span>Payment Success</span>
                ) : (
                  <span>Sign & Pay (Simulate)</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ESCROW PAYMENT WIZARD MODAL */}
      {isEscrowModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 shadow-2xl animate-fade-in space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <Sparkles className="h-5 w-5 text-purple-600" />
                <span>Stellar Escrow Funding</span>
              </h3>
              <button
                onClick={() => { if (!isProcessingPayment) setIsEscrowModalOpen(false); }}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-50 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-slate-500 text-xs">
              Secure your funds in the platform escrow account. They will remain locked until you approve the deliverables.
            </p>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between border-b border-slate-50 py-1">
                <span className="text-slate-500">Invoice Reference:</span>
                <span className="font-mono font-bold text-slate-900">{selectedInvoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 py-1">
                <span className="text-slate-500">Escrow Value:</span>
                <span className="font-bold text-slate-900">{selectedInvoice.amount} XLM</span>
              </div>
            </div>

            {paymentLogs.length > 0 && (
              <div className="bg-slate-950 text-slate-300 font-mono text-[10px] p-4 rounded-2xl max-h-40 overflow-y-auto space-y-1.5 border border-slate-900">
                {paymentLogs.map((log, index) => (
                  <div key={index} className="flex items-start space-x-1">
                    <span className="text-purple-400">&gt;</span>
                    <span className="break-all">{log}</span>
                  </div>
                ))}
              </div>
            )}

            {txHash && (
              <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl space-y-1 text-center text-xs">
                <div className="text-emerald-800 font-bold">Escrow Funded!</div>
                <a
                  href={`https://stellar.expert/explorer/testnet/tx/${txHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-purple-600 hover:underline break-all block text-[10px] font-mono"
                >
                  Explorer Link: {txHash.substring(0, 16)}...
                </a>
              </div>
            )}

            <div className="pt-2">
              <button
                onClick={handleEscrowFunding}
                disabled={isProcessingPayment}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-all shadow-md shadow-purple-600/10 flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
              >
                {isProcessingPayment ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Funding Escrow...</span>
                  </>
                ) : txHash ? (
                  <span>Escrow Deposited</span>
                ) : (
                  <span>Deposit Escrow (Simulate)</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
