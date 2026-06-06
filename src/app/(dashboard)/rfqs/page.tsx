'use client';

import React, { useState } from 'react';
import { useStore } from '@/hooks/useStore';
import Link from 'next/link';
import { 
  Plus, 
  Calendar, 
  Users, 
  ArrowRight
} from 'lucide-react';

export default function RFQList() {
  const { rfqs, quotations, user } = useStore();
  const [statusFilter, setStatusFilter] = useState('all');

  // Filter RFQs
  const filteredRFQs = rfqs.filter(r => {
    return statusFilter === 'all' || r.status === statusFilter;
  });

  const isOfficerOrAdmin = user?.role === 'admin' || user?.role === 'officer';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">RFQ Requisitions</h1>
          <p className="text-slate-400 text-sm">Issue Requests for Quotation (RFQs) and monitor supplier proposal responses.</p>
        </div>
        {isOfficerOrAdmin && (
          <Link
            href="/rfqs/new"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-sm transition"
          >
            <Plus className="w-4 h-4" />
            Create RFQ Requisition
          </Link>
        )}
      </div>

      {/* Help Banner - Very clear explanation of what this page is for */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-start gap-3 print:hidden">
        <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-500">
          <Calendar className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-sm text-slate-100">About Request for Quotation (RFQ)</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            An RFQ is a request sent to supplier businesses (Vendors) asking for their best price bids (Quotations).
            {user?.role === 'vendor' ? " As a vendor, you can look for published RFQs assigned to you and submit your price bid." : " Procurement officers can click 'Create RFQ Requisition' to ask suppliers for bids. When biddings are received, click 'Compare Bids' to view a side-by-side pricing analysis."}
          </p>
        </div>
      </div>

      {/* Filter Options */}
      <div className="flex bg-slate-900 border border-slate-800 p-2 rounded-xl max-w-sm">
        {(['all', 'draft', 'published', 'closed', 'approved'] as const).map(status => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize transition
              ${statusFilter === status 
                ? 'bg-indigo-600 text-white shadow' 
                : 'text-slate-400 hover:text-slate-200'
              }
            `}
          >
            {status}
          </button>
        ))}
      </div>

      {/* List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredRFQs.map((rfq) => {
          // Count quotes submitted for this RFQ
          const submittedQuotesCount = quotations.filter(q => q.rfq_id === rfq.id && q.status === 'submitted').length;
          
          return (
            <div 
              key={rfq.id} 
              className="bg-slate-900 border border-slate-800 hover:border-slate-700/60 rounded-2xl p-5 flex flex-col justify-between space-y-4 transition hover:shadow-xl"
            >
              {/* Header */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-start gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase border
                    ${rfq.status === 'published' ? 'bg-indigo-950/20 border-indigo-800/60 text-indigo-400' : ''}
                    ${rfq.status === 'approved' ? 'bg-emerald-950/20 border-emerald-800/60 text-emerald-400' : ''}
                    ${rfq.status === 'closed' ? 'bg-red-950/20 border-red-800/60 text-red-400' : ''}
                    ${rfq.status === 'draft' ? 'bg-slate-950/20 border-slate-800/60 text-slate-400' : ''}
                  `}>
                    {rfq.status}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">#{rfq.id.slice(0, 6)}</span>
                </div>
                
                <h3 className="font-bold text-base text-slate-100 hover:underline">
                  <Link href={`/rfqs/${rfq.id}`}>{rfq.title}</Link>
                </h3>
                
                <p className="text-xs text-slate-400 line-clamp-2">{rfq.description || 'No description provided.'}</p>
              </div>

              {/* Items & Vendors summary */}
              <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-slate-800/60 text-xs text-slate-400">
                <div className="space-y-0.5">
                  <span className="text-slate-500 text-[10px] uppercase font-medium">Requisition Items</span>
                  <span className="text-slate-200 font-semibold block">{rfq.items?.length || 1} units</span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-slate-500 text-[10px] uppercase font-medium">Assigned Vendors</span>
                  <span className="text-slate-200 font-semibold block flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    {rfq.assigned_vendors?.length || 0}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-slate-500 text-[10px] uppercase font-medium">Bids Submitted</span>
                  <span className="text-indigo-400 font-semibold block">{submittedQuotesCount} offers</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Deadline: <strong className="text-slate-300">{new Date(rfq.deadline).toLocaleDateString()}</strong></span>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    href={`/rfqs/${rfq.id}`}
                    className="text-xs text-slate-300 hover:text-slate-100 font-semibold transition"
                  >
                    View Details
                  </Link>

                  {submittedQuotesCount > 0 && (
                    <Link
                      href={`/rfqs/${rfq.id}/comparison`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-xs font-semibold border border-indigo-500/30 transition"
                    >
                      Compare Bids
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {filteredRFQs.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 bg-slate-900 border border-slate-800 rounded-2xl">
            No RFQ requisitions matched your status filter.
          </div>
        )}
      </div>
    </div>
  );
}
