'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/hooks/useStore';
import { ArrowLeft, Save, Building, Info } from 'lucide-react';
import Link from 'next/link';

export default function RegisterVendor() {
  const router = useRouter();
  const { addVendor } = useStore();

  const [companyName, setCompanyName] = useState('');
  const [category, setCategory] = useState('IT Hardware');
  const [gstNumber, setGstNumber] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState('5.0');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSaving(true);

    if (!companyName || !contactPerson || !phone || !email) {
      setErrorMsg('Please complete all required fields.');
      setIsSaving(false);
      return;
    }

    // Basic GST validator (15 characters)
    if (gstNumber && gstNumber.length !== 15) {
      setErrorMsg('GSTIN must be exactly 15 characters long.');
      setIsSaving(false);
      return;
    }

    try {
      await addVendor({
        company_name: companyName,
        category,
        gst_number: gstNumber,
        contact_person: contactPerson,
        phone,
        email,
        status: 'active',
        rating: Number(rating)
      });
      router.push('/vendors');
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String(err.message) : 'Error occurred while saving vendor.';
      setErrorMsg(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Link href="/vendors" className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200 transition">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <span className="text-xs text-slate-500 font-medium">CRM Portal</span>
          <h1 className="text-xl font-bold text-slate-100">Register New Vendor</h1>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-800/60 text-red-400 text-xs">
          {errorMsg}
        </div>
      )}

      {/* Register Form */}
      <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-800/60">
          <Building className="w-5 h-5 text-indigo-400" />
          <h2 className="text-sm font-semibold text-slate-200">Company & Classification Details</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Company Name *</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Apex Technology Solutions"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Primary Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
            >
              <option value="IT Hardware">IT Hardware</option>
              <option value="IT Software">IT Software</option>
              <option value="Logistics">Logistics</option>
              <option value="Office Supplies">Office Supplies</option>
              <option value="Manufacturing">Manufacturing</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">GST Identification Number (GSTIN)</label>
            <input
              type="text"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
              placeholder="e.g. 27AAAAA1111A1Z1"
              maxLength={15}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Initial Quality Rating (0.0 to 5.0)</label>
            <input
              type="number"
              min={0}
              max={5}
              step="0.1"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-4 pb-4 border-b border-slate-800/60">
          <Info className="w-5 h-5 text-emerald-400" />
          <h2 className="text-sm font-semibold text-slate-200">Contact Point & Communications</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Contact Person *</label>
            <input
              type="text"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Contact Phone *</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +91 98765 43210"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Official Email *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. contact@apextech.com"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
              required
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800/60 flex justify-end gap-3">
          <Link
            href="/vendors"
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
            {isSaving ? 'Saving...' : 'Register Vendor'}
          </button>
        </div>
      </form>
    </div>
  );
}
