'use client';

import React from 'react';
import { useStore } from '@/hooks/useStore';
import Link from 'next/link';
import { 
  ArrowLeft, 
  ClipboardList, 
  Printer, 
  ShieldCheck 
} from 'lucide-react';

export default function PODetail({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = React.use(params);
  const poId = resolvedParams.id;
  const { purchaseOrders, vendors, quotations, rfqs, user, updatePOStatus } = useStore();

  const po = purchaseOrders.find(p => p.id === poId);
  const vendor = vendors.find(v => v.id === po?.vendor_id);
  const quotation = quotations.find(q => q.id === po?.quotation_id);
  const rfq = rfqs.find(r => r.id === quotation?.rfq_id);

  if (!po) {
    return (
      <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl">
        <p className="text-slate-400">Purchase Order record not found.</p>
        <Link href="/purchase-orders" className="text-indigo-400 hover:underline mt-2 inline-block text-sm">
          Return to list
        </Link>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleUpdateStatus = async (status: 'accepted' | 'completed' | 'cancelled') => {
    try {
      await updatePOStatus(po.id, status);
    } catch (err: unknown) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Help Banner - Very clear explanation of what this page is for */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-start gap-3 print:hidden">
        <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-500">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-sm text-slate-100">About Purchase Orders</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            A Purchase Order (PO) is an official contract agreement sent to a supplier.
            {user?.role === 'vendor' && " Review the terms below and click 'Accept Purchase Order' to confirm delivery and generate the invoice bill."}
            {user?.role === 'officer' && " Monitor this contract, mark it as 'Completed' once the supplier delivers the items, or 'Cancel' the contract if needed."}
            {(user?.role === 'admin' || user?.role === 'manager') && " Monitor this contract's progress and audit log updates."}
          </p>
        </div>
      </div>

      {/* Action Controls for Status Transition */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="text-xs text-slate-400">
          Current Contract State: <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase border ml-1
            ${po.status === 'sent' ? 'bg-indigo-950/20 border-indigo-800/60 text-indigo-400' : ''}
            ${po.status === 'accepted' ? 'bg-amber-950/20 border-amber-800/60 text-amber-400' : ''}
            ${po.status === 'completed' ? 'bg-emerald-950/20 border-emerald-800/60 text-emerald-400' : ''}
            ${po.status === 'cancelled' ? 'bg-red-950/20 border-red-800/60 text-red-400' : ''}
            ${po.status === 'draft' ? 'bg-slate-950/20 border-slate-800/60 text-slate-400' : ''}
          `}>{po.status}</span>
        </div>
        
        <div className="flex gap-2">
          {/* Vendor actions */}
          {user?.role === 'vendor' && po.status === 'sent' && (
            <button
              onClick={() => handleUpdateStatus('accepted')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
            >
              Accept Purchase Order
            </button>
          )}

          {/* Officer/Admin actions */}
          {(user?.role === 'officer' || user?.role === 'admin') && po.status === 'accepted' && (
            <button
              onClick={() => handleUpdateStatus('completed')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
            >
              Mark as Completed (Delivered)
            </button>
          )}

          {/* Cancel action */}
          {po.status !== 'completed' && po.status !== 'cancelled' && (user?.role === 'officer' || user?.role === 'admin' || (user?.role === 'vendor' && po.status === 'sent')) && (
            <button
              onClick={() => handleUpdateStatus('cancelled')}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
            >
              Cancel Contract
            </button>
          )}
        </div>
      </div>

      {/* Breadcrumb / Action header */}
      <div className="flex justify-between items-center print:hidden">
        <div className="flex items-center gap-2">
          <Link href="/purchase-orders" className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200 transition">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <span className="text-xs text-slate-500 font-medium">Contracts Desk</span>
            <h1 className="text-lg font-bold text-slate-100">{po.po_number}</h1>
          </div>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-850 font-semibold text-sm transition"
        >
          <Printer className="w-4 h-4" />
          Print Contract Sheet
        </button>
      </div>

      {/* Main Print Layout Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-8 print:bg-white print:text-slate-950 print:border-none print:shadow-none">
        
        {/* Invoice / PO Header branding */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-800/80 print:border-slate-300">
          <div className="space-y-1">
            <span className="text-xs text-indigo-400 font-bold tracking-widest uppercase block print:text-indigo-600">VendorBridge ERP Systems</span>
            <h2 className="text-xl font-extrabold text-slate-100 print:text-slate-950">AUTHORIZED PURCHASE ORDER</h2>
          </div>

          <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl text-xs space-y-1 text-left print:bg-slate-100 print:border-slate-350">
            <div>PO Number: <strong className="text-slate-200 print:text-slate-950">{po.po_number}</strong></div>
            <div>Date Issued: <span className="text-slate-400 print:text-slate-650">{new Date(po.created_at).toLocaleDateString()}</span></div>
            <div>Status: <span className="font-semibold text-emerald-400 capitalize">{po.status}</span></div>
          </div>
        </div>

        {/* Client vs Vendor Addresses */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
          {/* Client Buyer */}
          <div className="space-y-2">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Issued To (Buyer)</span>
            <div className="font-extrabold text-slate-200 print:text-slate-950 text-sm">VendorBridge Corporation Private Limited</div>
            <p className="text-slate-400 print:text-slate-650 leading-relaxed">
              Global Procurement Center, Building E-7<br />
              Tech City Sector V, BKC Road<br />
              Mumbai, MH, 400051<br />
              Email: billing@vendorbridge.com
            </p>
          </div>

          {/* Supplier Vendor */}
          <div className="space-y-2">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Issued From (Vendor Supplier)</span>
            <div className="font-extrabold text-slate-200 print:text-slate-950 text-sm">{vendor?.company_name || 'Apex Vendor'}</div>
            <p className="text-slate-400 print:text-slate-650 leading-relaxed">
              Contact: {vendor?.contact_person || 'Representative'}<br />
              Phone: {vendor?.phone || 'N/A'}<br />
              Email: {vendor?.email || 'N/A'}<br />
              GSTIN: {vendor?.gst_number || 'N/A'}
            </p>
          </div>
        </div>

        {/* Product Items Table */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-indigo-400" />
            <h3 className="font-bold text-xs text-slate-300 print:text-slate-800 uppercase tracking-wider">Fulfillment Specifications</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800 print:bg-slate-100 print:text-slate-800 print:border-slate-350">
                <tr>
                  <th className="py-2.5 px-3">Item details</th>
                  <th className="py-2.5 px-3">Required Lead Time</th>
                  <th className="py-2.5 px-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 print:divide-slate-300">
                {rfq?.items?.map((item, idx) => (
                  <tr key={idx} className="print:text-slate-900">
                    <td className="py-3.5 px-3">
                      <div className="font-semibold">{item.item_name}</div>
                      <span className="text-[10px] text-slate-500">Qty: {item.quantity} {item.unit}</span>
                    </td>
                    <td className="py-3.5 px-3 text-slate-400 print:text-slate-600">{po.status === 'completed' ? 'Delivered' : `${quotation?.delivery_days || 7} days SLA`}</td>
                    <td className="py-3.5 px-3 text-right font-semibold">₹{po.total_amount.toLocaleString('en-IN')}</td>
                  </tr>
                )) || (
                  <tr className="print:text-slate-900">
                    <td className="py-3.5 px-3">
                      <div className="font-semibold">{rfq?.title || 'Contract Agreement Bundle'}</div>
                      <span className="text-[10px] text-slate-500">Qty: {rfq?.quantity || 1} units</span>
                    </td>
                    <td className="py-3.5 px-3 text-slate-400 print:text-slate-600">{po.status === 'completed' ? 'Delivered' : `${quotation?.delivery_days || 7} days SLA`}</td>
                    <td className="py-3.5 px-3 text-right font-semibold">₹{po.total_amount.toLocaleString('en-IN')}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary pricing totals */}
        <div className="pt-4 border-t border-slate-800/80 flex justify-end print:border-slate-300">
          <div className="w-full max-w-xs space-y-2 text-xs">
            <div className="flex justify-between items-center text-slate-400 print:text-slate-600">
              <span>Agreement Subtotal:</span>
              <span>₹{po.total_amount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center text-slate-400 print:text-slate-600">
              <span>Trade Discounts:</span>
              <span>₹0.00</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-800/60 text-slate-200 font-extrabold text-sm print:text-slate-950 print:border-slate-300">
              <span>Final Contract Sum:</span>
              <span>₹{po.total_amount.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Terms details & Authorized Signatures */}
        <div className="pt-6 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs text-slate-500 print:border-slate-300">
          <div className="space-y-1">
            <span className="font-bold text-slate-400 print:text-slate-800 uppercase tracking-wider text-[10px]">Legal Terms & Conditions</span>
            <p className="leading-relaxed text-[10.5px]">
              This Purchase Order serves as a binding contract. Fulfillment of items must match specified deadlines and SLA timelines. Payment terms: Net 30 upon invoice receipt.
            </p>
          </div>

          <div className="text-right flex flex-col justify-end items-end space-y-4">
            <div className="flex items-center gap-1 text-emerald-400 font-bold text-[10px] uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              Digitally Authorized Sign-off
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block uppercase tracking-wider">Authorized Buyer Officer</span>
              <span className="text-slate-300 print:text-slate-900 font-semibold block mt-0.5">Procurement Management Office</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
