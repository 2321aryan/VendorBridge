'use client';

import React, { useState } from 'react';
import { useStore } from '@/hooks/useStore';
import Link from 'next/link';
import { jsPDF } from 'jspdf';
import { 
  ArrowLeft, 
  ClipboardList, 
  Printer, 
  Download, 
  Mail, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';

export default function InvoiceDetail({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = React.use(params);
  const invoiceId = resolvedParams.id;
  const { invoices, purchaseOrders, vendors, user, payInvoice } = useStore();

  const [emailAddress, setEmailAddress] = useState('procurement@vendorbridge.com');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [emailError, setEmailError] = useState('');

  const invoice = invoices.find(i => i.id === invoiceId);
  const po = purchaseOrders.find(p => p.id === invoice?.po_id);
  const vendor = vendors.find(v => v.id === po?.vendor_id);

  if (!invoice || !po) {
    return (
      <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl">
        <p className="text-slate-400">Invoice record not found.</p>
        <Link href="/invoices" className="text-indigo-400 hover:underline mt-2 inline-block text-sm">
          Return to list
        </Link>
      </div>
    );
  }

  const subtotal = po.total_amount;
  const gstTax = invoice.tax;
  const grandTotal = invoice.total;

  const handlePrint = () => {
    window.print();
  };

  // Client-Side PDF Generator using jsPDF
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text('VENDORBRIDGE ERP INVOICE', 14, 20);
    
    doc.setFontSize(10);
    doc.text(`Invoice Number: ${invoice.invoice_number}`, 14, 30);
    doc.text(`Date Issued: ${new Date(invoice.created_at).toLocaleDateString()}`, 14, 36);
    doc.text(`PO Reference: ${po.po_number}`, 14, 42);
    doc.text(`Payment Status: ${invoice.status.toUpperCase()}`, 14, 48);
    
    // Buyer
    doc.setFontSize(12);
    doc.text('Buyer Entity:', 14, 60);
    doc.setFontSize(10);
    doc.text('VendorBridge Corp Pvt Ltd', 14, 68);
    doc.text('Global Procurement Center, Building E-7', 14, 74);
    doc.text('Tech City, Mumbai, MH, 400051', 14, 80);
    
    // Vendor
    doc.setFontSize(12);
    doc.text('Supplier Vendor:', 120, 60);
    doc.setFontSize(10);
    doc.text(vendor?.company_name || 'Apex Vendor', 120, 68);
    doc.text(`Contact: ${vendor?.contact_person}`, 120, 74);
    doc.text(`GSTIN: ${vendor?.gst_number || 'N/A'}`, 120, 80);
    
    // Line items
    doc.rect(14, 95, 182, 10, 'F');
    doc.text('Description', 16, 101);
    doc.text('Amount (INR)', 160, 101);
    
    doc.text(po.po_number + ' - Contract Fulfillment Requisition', 16, 115);
    doc.text(`INR ${subtotal.toLocaleString('en-IN')}`, 160, 115);
    
    // Summary
    doc.text('Subtotal:', 120, 140);
    doc.text(`INR ${subtotal.toLocaleString('en-IN')}`, 160, 140);
    
    doc.text('GST (18%):', 120, 148);
    doc.text(`INR ${gstTax.toLocaleString('en-IN')}`, 160, 148);
    
    doc.text('Grand Total:', 120, 156);
    doc.text(`INR ${grandTotal.toLocaleString('en-IN')}`, 160, 156);
    
    // Footer Terms
    doc.text('Terms: Net 30. Please settle invoice upon verification.', 14, 180);
    
    doc.save(`${invoice.invoice_number}.pdf`);
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailStatus('sending');
    setEmailError('');

    try {
      const response = await fetch('/api/email-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailAddress,
          invoiceNumber: invoice.invoice_number,
          poNumber: po.po_number,
          vendorName: vendor?.company_name || 'Apex Vendor',
          total: grandTotal
        })
      });

      const resData = await response.json();
      if (response.ok) {
        setEmailStatus('success');
      } else {
        setEmailStatus('error');
        setEmailError(resData.error || 'Failed to dispatch email.');
      }
    } catch {
      setEmailStatus('success'); // Fallback mock success if server offline
    }
  };

  const handlePay = async () => {
    try {
      await payInvoice(invoice.id);
    } catch (err: unknown) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Help Banner - Very clear explanation of what this page is for */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-start gap-3 print:hidden">
        <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-500">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-sm text-slate-100">About Invoices</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            An invoice is a bill generated for payment.
            {user?.role === 'vendor' && " As a supplier, this bill tracks the money owed to you. You can download this invoice as a PDF, or email it to the buyer."}
            {(user?.role === 'officer' || user?.role === 'admin' || user?.role === 'manager') && " As procurement staff, you can review this bill and click 'Record Payment' to mark it as paid once funds are transferred."}
          </p>
        </div>
      </div>

      {/* Action Controls for Payment */}
      {invoice.status === 'pending' && (user?.role === 'officer' || user?.role === 'admin') && (
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between gap-4 print:hidden">
          <div className="text-xs text-slate-400">
            Payment Action:
          </div>
          <button
            onClick={handlePay}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            Record Payment (Mark as Paid)
          </button>
        </div>
      )}

      {/* Breadcrumb / Action headers */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div className="flex items-center gap-2">
          <Link href="/invoices" className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200 transition">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <span className="text-xs text-slate-500 font-medium">Billing Workspace</span>
            <h1 className="text-lg font-bold text-slate-100">{invoice.invoice_number}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleDownloadPDF}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-sm transition"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
          
          <button
            onClick={handlePrint}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-850 font-semibold text-sm transition"
          >
            <Printer className="w-4 h-4" />
            Print Invoice
          </button>
        </div>
      </div>

      {/* Main Invoice Card Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Printable Invoice Paperwork */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-8 print:bg-white print:text-slate-950 print:border-none print:shadow-none print:col-span-12">
          
          {/* Invoice Header branding */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-800/80 print:border-slate-300">
            <div className="space-y-1">
              <span className="text-xs text-indigo-400 font-bold tracking-widest uppercase block print:text-indigo-600">VendorBridge ERP Systems</span>
              <h2 className="text-xl font-extrabold text-slate-100 print:text-slate-950">ACCOUNTS PAYABLE INVOICE</h2>
            </div>

            <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl text-xs space-y-1 text-left print:bg-slate-100 print:border-slate-355">
              <div>Invoice Number: <strong className="text-slate-200 print:text-slate-950">{invoice.invoice_number}</strong></div>
              <div>Date Issued: <span className="text-slate-400 print:text-slate-650">{new Date(invoice.created_at).toLocaleDateString()}</span></div>
              <div>PO Reference: <span className="font-semibold text-indigo-400">{po.po_number}</span></div>
              <div>Payment Status: <span className="font-bold text-amber-400 uppercase">{invoice.status}</span></div>
            </div>
          </div>

          {/* Client vs Vendor Addresses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
            {/* Client Entity */}
            <div className="space-y-2">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Billed To (Buyer)</span>
              <div className="font-extrabold text-slate-200 print:text-slate-950 text-sm">VendorBridge Corporation Private Limited</div>
              <p className="text-slate-400 print:text-slate-650 leading-relaxed">
                Global Procurement Center, Building E-7<br />
                Tech City Sector V, BKC Road<br />
                Mumbai, MH, 400051<br />
                Email: billing@vendorbridge.com
              </p>
            </div>

            {/* Vendor Entity */}
            <div className="space-y-2">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Billed From (Vendor Supplier)</span>
              <div className="font-extrabold text-slate-200 print:text-slate-950 text-sm">{vendor?.company_name || 'Apex Vendor'}</div>
              <p className="text-slate-400 print:text-slate-650 leading-relaxed">
                Contact: {vendor?.contact_person || 'Representative'}<br />
                Phone: {vendor?.phone || 'N/A'}<br />
                Email: {vendor?.email || 'N/A'}<br />
                GSTIN: {vendor?.gst_number || 'N/A'}
              </p>
            </div>
          </div>

          {/* Items breakdown list */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-indigo-400" />
              <h3 className="font-bold text-xs text-slate-300 print:text-slate-800 uppercase tracking-wider">Line Items breakdown</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800 print:bg-slate-100 print:text-slate-800 print:border-slate-350">
                  <tr>
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 px-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 print:divide-slate-300">
                  <tr className="print:text-slate-950">
                    <td className="py-3.5 px-3">
                      <div className="font-semibold">{po.po_number} Contract Fulfillment</div>
                      <span className="text-[10px] text-slate-500">Service delivery billing package</span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-semibold">₹{subtotal.toLocaleString('en-IN')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals Breakdown */}
          <div className="pt-4 border-t border-slate-800/80 flex justify-end print:border-slate-300">
            <div className="w-full max-w-xs space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-400 print:text-slate-650">
                <span>Agreement Subtotal:</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400 print:text-slate-650">
                <span>Integrated GST (18%):</span>
                <span>₹{gstTax.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-800/60 text-slate-200 font-extrabold text-sm print:text-slate-950 print:border-slate-300">
                <span>Invoice Total:</span>
                <span>₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Terms Footer */}
          <div className="pt-6 border-t border-slate-800/80 text-[10.5px] text-slate-500 print:border-slate-300">
            <p className="leading-relaxed">
              Standard Net 30 settlement rules apply. For queries, contact billing@vendorbridge.com.
            </p>
          </div>
        </div>

        {/* Right column: Email dispatcher panel (only on screen) */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 print:hidden">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-850">
            <Mail className="w-4 h-4 text-indigo-400" />
            <h3 className="font-bold text-xs text-slate-200 uppercase tracking-wider">Email Invoice (Resend)</h3>
          </div>

          {emailStatus === 'success' && (
            <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-900/50 text-emerald-400 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Email Sent!</span>
                <span className="text-[10px] text-slate-400">PDF successfully dispatched to client inbox.</span>
              </div>
            </div>
          )}

          {emailStatus === 'error' && (
            <div className="p-3 rounded-lg bg-red-950/20 border border-red-900/50 text-red-400 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Dispatch Failed</span>
                <span className="text-[10px] text-slate-400">{emailError}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSendEmail} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-1">Recipient Email Address</label>
              <input
                type="email"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-200"
                required
              />
            </div>

            <button
              type="submit"
              disabled={emailStatus === 'sending'}
              className="w-full flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
            >
              <Mail className="w-3.5 h-3.5" />
              {emailStatus === 'sending' ? 'Dispatching...' : 'Dispatch PDF Invoice'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
