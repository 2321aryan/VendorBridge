'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/hooks/useStore';
import { ArrowLeft, Save, Plus, Trash2, Users, FileText } from 'lucide-react';
import Link from 'next/link';

interface ItemRow {
  item_name: string;
  quantity: number;
  unit: string;
}

export default function CreateRFQ() {
  const router = useRouter();
  const { vendors, addRFQ } = useStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [items, setItems] = useState<ItemRow[]>([{ item_name: '', quantity: 1, unit: 'units' }]);
  const [assignedVendors, setAssignedVendors] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Items manipulation
  const handleAddItem = () => {
    setItems([...items, { item_name: '', quantity: 1, unit: 'units' }]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length === 1) return;
    setItems(items.filter((_, idx) => idx !== index));
  };

  const handleItemChange = (index: number, field: keyof ItemRow, value: string | number) => {
    const updated = items.map((row, idx) => {
      if (idx === index) {
        return { ...row, [field]: value };
      }
      return row;
    });
    setItems(updated);
  };

  // Vendor assignment toggle
  const handleToggleVendor = (vendorId: string) => {
    if (assignedVendors.includes(vendorId)) {
      setAssignedVendors(assignedVendors.filter(id => id !== vendorId));
    } else {
      setAssignedVendors([...assignedVendors, vendorId]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSaving(true);

    if (!title || !deadline || items.some(item => !item.item_name)) {
      setErrorMsg('Please complete all required fields and item descriptions.');
      setIsSaving(false);
      return;
    }

    if (assignedVendors.length === 0) {
      setErrorMsg('Please assign at least one vendor to this RFQ.');
      setIsSaving(false);
      return;
    }

    try {
      // Total requisition quantity sum
      const totalQty = items.reduce((sum, item) => sum + Number(item.quantity), 0);

      await addRFQ(
        {
          title,
          description,
          quantity: totalQty,
          deadline,
          attachment_url: attachmentUrl,
          status: 'published' // Auto-publish for the demo flow
        },
        items,
        assignedVendors
      );
      router.push('/rfqs');
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String(err.message) : 'Error occurred while saving RFQ.';
      setErrorMsg(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Link href="/rfqs" className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200 transition">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <span className="text-xs text-slate-500 font-medium">RFQ Portal</span>
          <h1 className="text-xl font-bold text-slate-100">Create Requisition</h1>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-800/60 text-red-400 text-xs">
          {errorMsg}
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Step 1: Core details */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800/60">
            <FileText className="w-5 h-5 text-indigo-400" />
            <h2 className="text-sm font-semibold text-slate-200">RFQ Requisition Details</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Requisition Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Purchase of High-End Office Computers"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Description & Terms</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Specify warranty, specifications, shipping instructions, etc..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Submission Deadline *</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Specifications Attachment URL</label>
              <input
                type="text"
                value={attachmentUrl}
                onChange={(e) => setAttachmentUrl(e.target.value)}
                placeholder="e.g. https://storage.url/blueprint.pdf"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
              />
            </div>
          </div>
        </div>

        {/* Step 2: Line Items */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/60">
            <h2 className="text-sm font-semibold text-slate-200">Requisition Line Items</h2>
            <button
              type="button"
              onClick={handleAddItem}
              className="flex items-center gap-1 px-3 py-1 rounded-lg border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/25 text-indigo-400 text-xs font-semibold transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Line Item
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item, idx) => (
              <div key={idx} className="flex gap-3 items-end">
                <div className="flex-1">
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Item Description / Model *</label>
                  <input
                    type="text"
                    value={item.item_name}
                    onChange={(e) => handleItemChange(idx, 'item_name', e.target.value)}
                    placeholder="e.g. Intel Core i7 Processor 13th Gen"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-200"
                    required
                  />
                </div>

                <div className="w-24">
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Quantity *</label>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-200"
                    required
                  />
                </div>

                <div className="w-24">
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Unit Type</label>
                  <input
                    type="text"
                    value={item.unit}
                    onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                    placeholder="units"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-200"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveItem(idx)}
                  className="p-2.5 rounded-lg border border-red-900/40 bg-red-950/10 hover:bg-red-950/30 text-red-400 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Step 3: Assign Vendors */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800/60">
            <Users className="w-5 h-5 text-emerald-400" />
            <h2 className="text-sm font-semibold text-slate-200">Invite Vendors for Bidding</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {vendors.map((v) => (
              <div 
                key={v.id}
                onClick={() => handleToggleVendor(v.id)}
                className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer select-none transition
                  ${assignedVendors.includes(v.id) 
                    ? 'border-indigo-500/80 bg-indigo-500/10 text-indigo-300' 
                    : 'border-slate-800 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-slate-200'
                  }
                `}
              >
                <div>
                  <span className="font-semibold text-xs text-slate-200 block">{v.company_name}</span>
                  <span className="text-[10px] text-slate-500">{v.category}</span>
                </div>
                <div className={`w-4 h-4 rounded border flex items-center justify-center
                  ${assignedVendors.includes(v.id) 
                    ? 'border-indigo-400 bg-indigo-500 text-white' 
                    : 'border-slate-700 bg-slate-800'
                  }
                `}>
                  {assignedVendors.includes(v.id) && <span className="text-[9px] font-bold">✔</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Panel */}
        <div className="flex justify-end gap-3">
          <Link
            href="/rfqs"
            className="px-4 py-2 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-900 font-semibold text-sm transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-semibold text-sm text-white transition"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Publishing...' : 'Publish RFQ'}
          </button>
        </div>
      </form>
    </div>
  );
}
