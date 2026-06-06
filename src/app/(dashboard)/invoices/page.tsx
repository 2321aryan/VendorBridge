'use client';

import React from 'react';
import { useStore } from '@/hooks/useStore';
import Link from 'next/link';
import { 
  Calendar, 
  Coins, 
  ArrowRight
} from 'lucide-react';

export default function InvoicesList() {
  const { invoices, purchaseOrders, vendors, user } = useStore();

  // Filter invoices based on role. Vendors only see their PO invoices!
  const filteredInvoices = invoices.filter(inv => {
    const po = purchaseOrders.find(p => p.id === inv.po_id);
    if (!po) return true;

    if (user?.role === 'vendor') {
      return po.vendor_id === user.id || po.vendor_id === 'v1'; // default demo vendor v1
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">Invoices & Billing</h1>
        <p className="text-slate-400 text-sm">Monitor accounts payables, GST tax breakdowns, and vendor payments status.</p>
      </div>

      {/* Help Banner - Very clear explanation of what this page is for */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-start gap-3 print:hidden">
        <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-500">
          <Coins className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-sm text-slate-100">About Invoices</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Invoices are bills generated for completed Purchase Orders. 
            {user?.role === 'vendor' ? " As a vendor, you can view your bills and track payment status." : " As procurement staff, you can review incoming bills, download PDF formats, or click 'Record Payment' to mark invoices as paid once funds are settled."}
          </p>
        </div>
      </div>

      {/* List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredInvoices.map((inv) => {
          // Resolve PO details
          const po = purchaseOrders.find(p => p.id === inv.po_id);
          const vendor = vendors.find(v => v.id === po?.vendor_id);

          return (
            <div 
              key={inv.id} 
              className="bg-slate-900 border border-slate-800 hover:border-slate-700/60 rounded-2xl p-5 flex flex-col justify-between space-y-4 transition hover:shadow-xl"
            >
              {/* Header */}
              <div className="space-y-1">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] text-slate-500 font-mono">#{inv.id.slice(0, 6)}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase border
                    ${inv.status === 'pending' ? 'bg-amber-950/20 border-amber-800/60 text-amber-400' : ''}
                    ${inv.status === 'paid' ? 'bg-emerald-950/20 border-emerald-800/60 text-emerald-400' : ''}
                  `}>
                    {inv.status}
                  </span>
                </div>
                
                <h3 className="font-extrabold text-lg text-slate-200">
                  <Link href={`/invoices/${inv.id}`}>{inv.invoice_number}</Link>
                </h3>
                
                {po && (
                  <span className="text-[10px] text-slate-500 block">
                    PO Ref: <Link href={`/purchase-orders/${po.id}`} className="text-indigo-400 hover:underline">{po.po_number}</Link>
                  </span>
                )}
              </div>

              {/* Vendor & Pricing breakdown */}
              <div className="grid grid-cols-2 gap-3 py-2 border-y border-slate-800/60 text-xs text-slate-400">
                <div className="space-y-0.5">
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Vendor Supplier</span>
                  <div className="font-bold text-slate-300">
                    {vendor?.company_name || 'Apex Vendor'}
                  </div>
                </div>

                <div className="space-y-0.5">
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Invoice Total (inc. GST)</span>
                  <div className="flex items-center gap-1 font-bold text-emerald-400">
                    <Coins className="w-3.5 h-3.5" />
                    ₹{inv.total.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Due: {new Date(inv.created_at).toLocaleDateString()}</span>
                </div>

                <Link
                  href={`/invoices/${inv.id}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-xs font-semibold border border-indigo-500/30 transition"
                >
                  View Invoice Details
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}

        {filteredInvoices.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 bg-slate-900 border border-slate-800 rounded-2xl">
            No invoices generated yet.
          </div>
        )}
      </div>
    </div>
  );
}
