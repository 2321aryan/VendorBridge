'use client';

import React, { useState } from 'react';
import { useStore } from '@/hooks/useStore';
import { 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Calendar,
  Building,
  Coins
} from 'lucide-react';

export default function ManagerApprovals() {
  const { approvals, quotations, rfqs, addApproval, user } = useStore();
  
  const [managerRemarks, setManagerRemarks] = useState('');
  const [actioningId, setActioningId] = useState<string | null>(null);

  // If active user is not manager/admin, show warning
  if (!user || (user.role !== 'manager' && user.role !== 'admin')) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-center space-y-3">
        <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
        <h2 className="text-lg font-bold text-red-700">Approvals Panel Restricted</h2>
        <p className="text-slate-600 text-xs max-w-md mx-auto">
          Approvals are restricted to managers and administrators. Please sign in with an account containing these permissions.
        </p>
      </div>
    );
  }

  // Filter pending approvals from store
  const pendingApprovals = approvals.filter(a => a.status === 'pending');
  const pastApprovals = approvals.filter(a => a.status !== 'pending');

  const handleAction = async (id: string, quotationId: string, status: 'approved' | 'rejected') => {
    setActioningId(id);
    try {
      await addApproval({
        quotation_id: quotationId,
        manager_id: user.id,
        remarks: managerRemarks || `Approved by Manager (${user.full_name}).`,
        status: status
      });
      // Clearremarks
      setManagerRemarks('');
    } catch (err) {
      console.error(err);
    } finally {
      setActioningId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">Workflow Approvals Desk</h1>
        <p className="text-slate-400 text-sm">Review pending quote procurement packages, add audit remarks, and issue authorizations.</p>
      </div>

      {/* Help Banner - Very clear explanation of what this page is for */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-start gap-3 print:hidden">
        <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-500">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-sm text-slate-100">About Workflow Approvals</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            This dashboard allows procurement Managers and Admins to approve or reject bid quotations submitted by suppliers. 
            Approving a bid automatically updates the quotation status to &apos;approved&apos; and issues a Purchase Order (PO) to the supplier.
          </p>
        </div>
      </div>

      {/* Grid of Pending Requests */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Pending Authorizations ({pendingApprovals.length})</h3>

        {pendingApprovals.map((app) => {
          // Resolve quote & RFQ details
          const quote = quotations.find(q => q.id === app.quotation_id);
          const rfq = rfqs.find(r => r.id === quote?.rfq_id);

          if (!quote || !rfq) return null;

          return (
            <div 
              key={app.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg animate-in fade-in slide-in-from-top-2 duration-200"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-2 pb-3.5 border-b border-slate-850">
                <div>
                  <span className="text-[10px] text-indigo-400 uppercase font-semibold">Procurement Requisition Authorization</span>
                  <h3 className="font-bold text-base text-slate-200 mt-0.5">{rfq.title}</h3>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Requested: {new Date(app.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Bid Details Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-950/80 border border-slate-850 text-xs">
                <div className="space-y-1">
                  <span className="text-slate-500 font-semibold text-[10px] uppercase">Vendor Bid</span>
                  <div className="flex items-center gap-1.5 text-slate-200 font-bold">
                    <Building className="w-4 h-4 text-slate-400" />
                    {quote.company_name}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-500 font-semibold text-[10px] uppercase">Quoted Cost</span>
                  <div className="flex items-center gap-1.5 text-slate-200 font-bold">
                    <Coins className="w-4 h-4 text-emerald-400" />
                    ₹{quote.price.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-500 font-semibold text-[10px] uppercase">Delivery Days</span>
                  <div className="text-slate-200 font-semibold">{quote.delivery_days} days SLA</div>
                </div>
              </div>

              {/* Remarks logs */}
              <div className="text-xs text-slate-400 space-y-1">
                <span className="text-slate-500 font-semibold">Officer Justification Remarks:</span>
                <p className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-850 italic text-slate-300">
                  &ldquo;{app.remarks || 'No notes provided by procurement officer.'}&rdquo;
                </p>
              </div>

              {/* Manager Actions Forms */}
              <div className="pt-2 flex flex-col gap-3">
                <label className="block text-xs font-semibold text-slate-400">Manager Authorization Remarks</label>
                <input
                  type="text"
                  placeholder="Input approval audits, budget code checks, or rejection justifications..."
                  value={managerRemarks}
                  onChange={(e) => setManagerRemarks(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-200"
                />

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    onClick={() => handleAction(app.id, app.quotation_id, 'rejected')}
                    disabled={actioningId !== null}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-500/30 bg-red-950/10 hover:bg-red-950/20 text-red-400 text-xs font-bold transition"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject Requisition
                  </button>
                  <button
                    onClick={() => handleAction(app.id, app.quotation_id, 'approved')}
                    disabled={actioningId !== null}
                    className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Authorize & Issue PO
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {pendingApprovals.length === 0 && (
          <div className="py-10 text-center text-slate-500 bg-slate-900 border border-slate-850 rounded-2xl text-xs">
            No pending authorizations in workflow queues.
          </div>
        )}
      </div>

      {/* Audit History Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Workflow History</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Quotation ID</th>
                <th className="py-2.5 px-3">Manager Action Remarks</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Signed Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-400">
              {pastApprovals.map((app) => (
                <tr key={app.id} className="hover:bg-slate-950/20">
                  <td className="py-3 px-3 font-mono text-slate-300">#{app.quotation_id.slice(0, 6)}...</td>
                  <td className="py-3 px-3 italic">{app.remarks}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-[4px] font-semibold text-[9px] uppercase border
                      ${app.status === 'approved' ? 'bg-emerald-950/20 border-emerald-800/60 text-emerald-400' : 'bg-red-950/20 border-red-800/60 text-red-400'}
                    `}>
                      {app.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-500">
                    {app.approved_at ? new Date(app.approved_at).toLocaleDateString() : 'N/A'}
                  </td>
                </tr>
              ))}
              {pastApprovals.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-500">No workflow history records.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
