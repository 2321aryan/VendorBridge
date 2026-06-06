'use client';

import React from 'react';
import { useStore } from '@/hooks/useStore';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Building, 
  Star, 
  Phone, 
  Mail, 
  FileText, 
  CheckCircle2, 
  Coins, 
  History
} from 'lucide-react';

export default function VendorDetail({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = React.use(params);
  const vendorId = resolvedParams.id;
  const { vendors, quotations, purchaseOrders, invoices } = useStore();

  const vendor = vendors.find(v => v.id === vendorId);

  if (!vendor) {
    return (
      <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl">
        <p className="text-slate-400">Vendor record not found.</p>
        <Link href="/vendors" className="text-indigo-400 hover:underline mt-2 inline-block text-sm">
          Return to CRM List
        </Link>
      </div>
    );
  }

  // 1. Metrics relative to vendor
  const vendorQuotations = quotations.filter(q => q.vendor_id === vendorId);
  const vendorPOs = purchaseOrders.filter(po => po.vendor_id === vendorId);
  
  // Total contracted value
  const totalContractValue = vendorPOs.reduce((sum, po) => sum + po.total_amount, 0);

  // Invoiced vs Paid
  const poIds = vendorPOs.map(po => po.id);
  const vendorInvoices = invoices.filter(inv => poIds.includes(inv.po_id));
  const pendingInvoiceAmount = vendorInvoices
    .filter(i => i.status === 'pending')
    .reduce((sum, i) => sum + i.total, 0);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Link href="/vendors" className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200 transition">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <span className="text-xs text-slate-500 font-medium">CRM Portal</span>
          <h1 className="text-xl font-bold text-slate-100">{vendor.company_name}</h1>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Vendor Profile details */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Building className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-100">{vendor.company_name}</h3>
                <span className="text-xs text-indigo-400 font-medium">{vendor.category}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-3.5 text-xs text-slate-400">
              <div>
                <span className="text-slate-500 font-medium block mb-0.5">GST Number</span>
                <span className="text-slate-200 font-semibold">{vendor.gst_number || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium block mb-0.5">Primary Contact</span>
                <span className="text-slate-200 font-medium">{vendor.contact_person}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-500" />
                <span>{vendor.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-500" />
                <span className="truncate">{vendor.email}</span>
              </div>
              <div>
                <span className="text-slate-500 font-medium block mb-0.5">Status</span>
                <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase border
                  ${vendor.status === 'active' 
                    ? 'bg-emerald-950/20 border-emerald-800/60 text-emerald-400' 
                    : 'bg-red-950/20 border-red-800/60 text-red-400'
                  }
                `}>
                  {vendor.status}
                </span>
              </div>
            </div>

            {/* Performance Panel */}
            <div className="pt-4 border-t border-slate-800">
              <span className="text-slate-500 text-xs font-medium block mb-2">Supplier SLA Rating</span>
              <div className="flex items-center gap-2 bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                <Star className="w-5 h-5 fill-amber-400 stroke-amber-400" />
                <div>
                  <span className="text-lg font-bold text-slate-100">{Number(vendor.rating).toFixed(1)}</span>
                  <span className="text-xs text-slate-500"> / 5.0</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Highly reliable delivery</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Historical transaction records */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 font-semibold uppercase">Quotations</span>
                <span className="text-lg font-bold text-slate-200 mt-0.5 block">{vendorQuotations.length}</span>
              </div>
              <FileText className="w-5 h-5 text-indigo-400" />
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 font-semibold uppercase">PO Contracts</span>
                <span className="text-lg font-bold text-slate-200 mt-0.5 block">{vendorPOs.length}</span>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 font-semibold uppercase">Contract Value</span>
                <span className="text-lg font-bold text-slate-200 mt-0.5 block">₹{totalContractValue.toLocaleString('en-IN')}</span>
              </div>
              <Coins className="w-5 h-5 text-amber-400" />
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 font-semibold uppercase">Pending Bills</span>
                <span className="text-lg font-bold text-slate-200 mt-0.5 block">₹{pendingInvoiceAmount.toLocaleString('en-IN')}</span>
              </div>
              <Coins className="w-5 h-5 text-rose-400" />
            </div>
          </div>

          {/* Quotations History Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-200">Historical Submissions & Quotations</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3">Quotation ID</th>
                    <th className="py-2.5 px-3">RFQ ID</th>
                    <th className="py-2.5 px-3">Quote Price</th>
                    <th className="py-2.5 px-3">Delivery Lead Time</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {vendorQuotations.map(q => (
                    <tr key={q.id} className="hover:bg-slate-950/40">
                      <td className="py-3 px-3 font-mono text-slate-300">#{q.id.slice(0, 6)}...</td>
                      <td className="py-3 px-3 font-mono text-indigo-400">
                        <Link href={`/rfqs/${q.rfq_id}`}>#{q.rfq_id.slice(0, 6)}...</Link>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-200">₹{q.price.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 text-slate-400">{q.delivery_days} days</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-[4px] font-semibold text-[10px] border uppercase
                          ${q.status === 'submitted' ? 'bg-indigo-950/20 border-indigo-800/60 text-indigo-400' : ''}
                          ${q.status === 'approved' ? 'bg-emerald-950/20 border-emerald-800/60 text-emerald-400' : ''}
                          ${q.status === 'rejected' ? 'bg-red-950/20 border-red-800/60 text-red-400' : ''}
                          ${q.status === 'draft' ? 'bg-slate-950/20 border-slate-800/60 text-slate-400' : ''}
                        `}>
                          {q.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {vendorQuotations.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No quotations submitted by this vendor yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
