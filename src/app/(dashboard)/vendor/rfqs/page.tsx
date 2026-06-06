'use client';

import React, { useState } from 'react';
import { useStore, RFQ } from '@/hooks/useStore';
import { 
  ClipboardList, 
  Calendar, 
  Send, 
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';

export default function VendorRFQPortal() {
  const { rfqs, quotations, submitQuotation, user } = useStore();
  
  const [selectedRFQ, setSelectedRFQ] = useState<RFQ | null>(null);
  const [price, setPrice] = useState('');
  const [deliveryDays, setDeliveryDays] = useState('7');
  const [notes, setNotes] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If active user is not a vendor, show warning
  if (!user || user.role !== 'vendor') {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-center space-y-3">
        <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
        <h2 className="text-lg font-bold text-red-700">Vendor Portal Restricted</h2>
        <p className="text-slate-600 text-xs max-w-md mx-auto">
          The Vendor Portal is restricted to supplier accounts. Please sign in with a Vendor account to submit bid quotations.
        </p>
      </div>
    );
  }

  // Filter RFQs assigned to this vendor
  const assignedRFQs = rfqs.filter(r => r.assigned_vendors?.includes(user.id) || r.assigned_vendors?.includes('v1'));

  const handleSelectRFQ = (rfq: RFQ) => {
    setSelectedRFQ(rfq);
    setPrice('');
    setDeliveryDays('7');
    setNotes('');
    setSuccessMsg('');
    setErrorMsg('');
  };

  const handleBidSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setIsSubmitting(true);

    if (!selectedRFQ) return;

    if (!price || Number(price) <= 0 || !deliveryDays) {
      setErrorMsg('Please enter valid quotation amounts and delivery days.');
      setIsSubmitting(false);
      return;
    }

    try {
      await submitQuotation({
        rfq_id: selectedRFQ.id,
        vendor_id: user.id === 'v1' ? 'v1' : 'v1', // default vendor workspace demo ID
        price: Number(price),
        delivery_days: Number(deliveryDays),
        notes,
        status: 'submitted'
      });
      setSuccessMsg('Bid submitted successfully to procurement office!');
      setTimeout(() => {
        setSelectedRFQ(null);
      }, 2000);
    } catch {
      setErrorMsg('Error submitting bid quotation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">Vendor Bidding Desk</h1>
        <p className="text-slate-400 text-sm">Review assigned client RFQs, modify specifications, and submit quotation bids.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Assigned RFQs list */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-semibold text-slate-200">Requisitions Invitations</h2>
            
            <div className="space-y-3">
              {assignedRFQs.map((rfq) => {
                const hasBid = quotations.some(q => q.rfq_id === rfq.id && q.status === 'submitted');
                return (
                  <div 
                    key={rfq.id}
                    onClick={() => handleSelectRFQ(rfq)}
                    className={`p-4 rounded-xl border cursor-pointer select-none transition text-left
                      ${selectedRFQ?.id === rfq.id 
                        ? 'border-indigo-500 bg-indigo-500/10' 
                        : 'border-slate-850 bg-slate-950 hover:bg-slate-900'
                      }
                    `}
                  >
                    <div className="flex justify-between items-start mb-1.5">
                      <span className="text-[10px] font-mono text-slate-500">#{rfq.id.slice(0, 6)}</span>
                      {hasBid ? (
                        <span className="flex items-center gap-0.5 text-[9px] font-semibold text-emerald-400 bg-emerald-950/20 border border-emerald-900/50 px-2 py-0.5 rounded">
                          <CheckCircle className="w-3 h-3" />
                          Bid Logged
                        </span>
                      ) : (
                        <span className="flex items-center gap-0.5 text-[9px] font-semibold text-indigo-400 bg-indigo-950/20 border border-indigo-900/50 px-2 py-0.5 rounded">
                          <Clock className="w-3 h-3" />
                          Bid Needed
                        </span>
                      )}
                    </div>
                    
                    <h3 className="font-bold text-sm text-slate-200">{rfq.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-1 mt-1">{rfq.description}</p>
                    
                    <div className="flex items-center gap-2 mt-3 text-[11px] text-slate-500">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Deadline: <strong className="text-slate-400">{new Date(rfq.deadline).toLocaleDateString()}</strong></span>
                    </div>
                  </div>
                );
              })}
              {assignedRFQs.length === 0 && (
                <div className="text-center py-8 text-slate-500 text-xs">You do not have any pending RFQ invitations.</div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Bid Submission Form */}
        <div className="lg:col-span-6">
          {selectedRFQ ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-850">
                <div>
                  <span className="text-[10px] text-indigo-400 uppercase font-semibold">RFQ Submission Portal</span>
                  <h3 className="font-bold text-sm text-slate-100">{selectedRFQ.title}</h3>
                </div>
                <button
                  onClick={() => setSelectedRFQ(null)}
                  className="text-xs text-slate-500 hover:text-slate-300"
                >
                  Close
                </button>
              </div>

              {successMsg && (
                <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-800/60 text-emerald-400 text-xs">
                  {successMsg}
                </div>
              )}
              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-950/40 border border-red-800/60 text-red-400 text-xs">
                  {errorMsg}
                </div>
              )}

              {/* Items checklist */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-850 space-y-2.5">
                <span className="text-[10px] text-slate-500 font-semibold uppercase block">Requested items summary</span>
                {selectedRFQ.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs text-slate-300">
                    <span>{item.item_name}</span>
                    <span className="font-semibold">{item.quantity} {item.unit}</span>
                  </div>
                )) || (
                  <div className="flex justify-between items-center text-xs text-slate-300">
                    <span>Product Requisition</span>
                    <span className="font-semibold">{selectedRFQ.quantity} units</span>
                  </div>
                )}
              </div>

              {/* Form inputs */}
              <form onSubmit={handleBidSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">Quoted Unit/Total Price (₹) *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-bold">₹</span>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="e.g. 500000"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">Delivery Lead Time (Days) *</label>
                  <div className="relative">
                    <input
                      type="number"
                      min={1}
                      value={deliveryDays}
                      onChange={(e) => setDeliveryDays(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5">Vendor Remarks & Scope of Work</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Specify specifications variants, delivery SLAs, custom discounts..."
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-semibold text-sm text-white transition"
                >
                  <Send className="w-4 h-4" />
                  {isSubmitting ? 'Submitting Bid...' : 'Submit Quotation Bid'}
                </button>
              </form>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center py-20 text-center text-slate-500 border border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
              <ClipboardList className="w-10 h-10 text-slate-600 mb-2" />
              <p className="text-xs">Select an RFQ requisition from the list to lodge a quotation proposal.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
