'use client';

import React from 'react';
import { useStore } from '@/hooks/useStore';
import Link from 'next/link';
import { 
  Calendar, 
  Building, 
  Coins, 
  ArrowRight
} from 'lucide-react';

export default function PurchaseOrdersList() {
  const { purchaseOrders, vendors, user } = useStore();

  // Filter purchase orders based on role. Vendors only see theirs!
  const filteredPOs = purchaseOrders.filter(po => {
    if (user?.role === 'vendor') {
      return po.vendor_id === user.id || po.vendor_id === 'v1'; // default demo vendor v1
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">Purchase Orders</h1>
        <p className="text-slate-400 text-sm">Review legally binding contract purchase agreements issued to vendors.</p>
      </div>

      {/* Help Banner - Very clear explanation of what this page is for */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-start gap-3 print:hidden">
        <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-500">
          <Calendar className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-sm text-slate-100">About Purchase Orders (PO)</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            A Purchase Order (PO) is a legally binding contract sent to a supplier after their quote bid has been approved.
            {user?.role === 'vendor' ? " As a vendor, you can review details of the POs issued to you and Accept them to generate invoice billing." : " As procurement staff, you can track issued POs, cancel them, or mark them as Completed once items are successfully delivered."}
          </p>
        </div>
      </div>

      {/* List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredPOs.map((po) => {
          // Resolve vendor details
          const vendor = vendors.find(v => v.id === po.vendor_id);

          return (
            <div 
              key={po.id} 
              className="bg-slate-900 border border-slate-800 hover:border-slate-700/60 rounded-2xl p-5 flex flex-col justify-between space-y-4 transition hover:shadow-xl"
            >
              {/* Header */}
              <div className="space-y-1">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] text-slate-500 font-mono">#{po.id.slice(0, 6)}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase border
                    ${po.status === 'sent' ? 'bg-indigo-950/20 border-indigo-800/60 text-indigo-400' : ''}
                    ${po.status === 'completed' ? 'bg-emerald-950/20 border-emerald-800/60 text-emerald-400' : ''}
                    ${po.status === 'draft' ? 'bg-slate-950/20 border-slate-800/60 text-slate-400' : ''}
                  `}>
                    {po.status}
                  </span>
                </div>
                
                <h3 className="font-extrabold text-lg text-slate-200">
                  <Link href={`/purchase-orders/${po.id}`}>{po.po_number}</Link>
                </h3>
              </div>

              {/* Company Details */}
              <div className="grid grid-cols-2 gap-3 py-2 border-y border-slate-800/60 text-xs text-slate-400">
                <div className="space-y-0.5">
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Vendor Supplier</span>
                  <div className="flex items-center gap-1 font-bold text-slate-300">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    {vendor?.company_name || 'Apex Vendor'}
                  </div>
                </div>

                <div className="space-y-0.5">
                  <span className="text-slate-500 text-[10px] uppercase font-semibold">Contract Sum</span>
                  <div className="flex items-center gap-1 font-bold text-emerald-400">
                    <Coins className="w-3.5 h-3.5" />
                    ₹{po.total_amount.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Issued: {new Date(po.created_at).toLocaleDateString()}</span>
                </div>

                <Link
                  href={`/purchase-orders/${po.id}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-xs font-semibold border border-indigo-500/30 transition"
                >
                  View Contract sheet
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}

        {filteredPOs.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 bg-slate-900 border border-slate-800 rounded-2xl">
            No issued Purchase Orders found.
          </div>
        )}
      </div>
    </div>
  );
}
