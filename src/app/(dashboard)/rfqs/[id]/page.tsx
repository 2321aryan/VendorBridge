'use client';

import React from 'react';
import { useStore } from '@/hooks/useStore';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Calendar, 
  Users, 
  ArrowRight,
  ClipboardList,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';

export default function RFQDetail({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = React.use(params);
  const rfqId = resolvedParams.id;
  const { rfqs, vendors, quotations } = useStore();

  const rfq = rfqs.find(r => r.id === rfqId);

  if (!rfq) {
    return (
      <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl">
        <p className="text-slate-400">RFQ requisition record not found.</p>
        <Link href="/rfqs" className="text-indigo-400 hover:underline mt-2 inline-block text-sm">
          Return to list
        </Link>
      </div>
    );
  }

  // 1. Resolve invited vendors
  const invitedVendors = vendors.filter(v => rfq.assigned_vendors?.includes(v.id));

  // 2. Resolve submitted quotations
  const submittedQuotations = quotations.filter(q => q.rfq_id === rfqId && q.status === 'submitted');



  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/rfqs" className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200 transition">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <span className="text-xs text-slate-500 font-medium">RFQ Portal</span>
            <h1 className="text-lg font-bold text-slate-100">{rfq.title}</h1>
          </div>
        </div>

        {submittedQuotations.length > 0 && (
          <Link
            href={`/rfqs/${rfq.id}/comparison`}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-sm transition"
          >
            <Sparkles className="w-4 h-4" />
            Compare Quotations
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: specs & items */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* RFQ card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-start">
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase border
                ${rfq.status === 'published' ? 'bg-indigo-950/20 border-indigo-800/60 text-indigo-400' : ''}
                ${rfq.status === 'approved' ? 'bg-emerald-950/20 border-emerald-800/60 text-emerald-400' : ''}
                ${rfq.status === 'closed' ? 'bg-red-950/20 border-red-800/60 text-red-400' : ''}
                ${rfq.status === 'draft' ? 'bg-slate-950/20 border-slate-800/60 text-slate-400' : ''}
              `}>
                {rfq.status}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="w-3.5 h-3.5" />
                <span>Deadline: <strong className="text-slate-300">{new Date(rfq.deadline).toLocaleDateString()}</strong></span>
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="font-bold text-slate-100 text-sm">Description</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{rfq.description || 'No description or custom terms provided.'}</p>
            </div>

            {rfq.attachment_url && (
              <div className="pt-2">
                <a 
                  href={rfq.attachment_url} 
                  target="_blank" 
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:underline"
                >
                  📄 View Technical Specifications PDF
                </a>
              </div>
            )}
          </div>

          {/* Line Items Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800/60">
              <ClipboardList className="w-5 h-5 text-indigo-400" />
              <h2 className="text-sm font-semibold text-slate-200">Requested Items Directory</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3">Item name</th>
                    <th className="py-2.5 px-3">Quantity</th>
                    <th className="py-2.5 px-3">Unit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {rfq.items?.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-950/40">
                      <td className="py-3 px-3 font-semibold text-slate-200">{item.item_name}</td>
                      <td className="py-3 px-3 text-slate-300">{item.quantity}</td>
                      <td className="py-3 px-3 text-slate-400 uppercase">{item.unit}</td>
                    </tr>
                  )) || (
                    <tr className="hover:bg-slate-950/40">
                      <td className="py-3 px-3 font-semibold text-slate-200">Requisition Items Bundle</td>
                      <td className="py-3 px-3 text-slate-300">{rfq.quantity}</td>
                      <td className="py-3 px-3 text-slate-400 uppercase">units</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right column: invited supplier logs */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Supplier assignments */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800/60">
              <Users className="w-5 h-5 text-emerald-400" />
              <h2 className="text-sm font-semibold text-slate-200">Invited Suppliers</h2>
            </div>

            <div className="space-y-3">
              {invitedVendors.map((v) => {
                const hasBid = quotations.some(q => q.rfq_id === rfqId && q.vendor_id === v.id && q.status === 'submitted');
                return (
                  <div key={v.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/50">
                    <div className="min-w-0 flex-1">
                      <span className="font-semibold text-xs text-slate-200 block truncate">{v.company_name}</span>
                      <span className="text-[10px] text-slate-500 block truncate">{v.category}</span>
                    </div>

                    <div>
                      {hasBid ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-950/20 border border-emerald-900/50 px-2 py-0.5 rounded">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Bid Lodged
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
                          <Clock className="w-3.5 h-3.5" />
                          Pending
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
              {invitedVendors.length === 0 && (
                <div className="text-center py-4 text-slate-500 text-xs">No vendors assigned to this RFQ.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
