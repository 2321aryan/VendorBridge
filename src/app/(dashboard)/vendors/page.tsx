'use client';

import React, { useState } from 'react';
import { useStore, Vendor } from '@/hooks/useStore';
import Link from 'next/link';
import { 
  Plus, 
  Search, 
  Filter, 
  Star, 
  Phone, 
  Mail, 
  CheckCircle, 
  AlertOctagon,
  Building
} from 'lucide-react';

export default function VendorsList() {
  const { vendors, updateVendor, user } = useStore();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Available categories for filtering
  const categories = Array.from(new Set(vendors.map(v => v.category)));

  // Filter vendors
  const filteredVendors = vendors.filter(v => {
    const matchesSearch = 
      v.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.contact_person.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || v.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || v.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const toggleStatus = async (id: string, currentStatus: Vendor['status']) => {
    const newStatus: Vendor['status'] = currentStatus === 'active' ? 'inactive' : 'active';
    await updateVendor(id, { status: newStatus });
  };

  const isOfficerOrAdmin = user?.role === 'admin' || user?.role === 'officer';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">Vendor Management CRM</h1>
          <p className="text-slate-400 text-sm">Review, register, and analyze critical supplier directories.</p>
        </div>
        {isOfficerOrAdmin && (
          <Link
            href="/vendors/new"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-sm transition"
          >
            <Plus className="w-4 h-4" />
            Register Supplier
          </Link>
        )}
      </div>

      {/* Help Banner - Very clear explanation of what this page is for */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-start gap-3 print:hidden">
        <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-500">
          <Building className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-sm text-slate-100">About Vendor Directory (CRM)</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            This directory lists all registered supplier businesses (Vendors). 
            You can search, filter by category/status, view performance ratings, or click &apos;Register Supplier&apos; to add a new contact card. 
            Clicking &apos;View History&apos; opens a supplier&apos;s full transaction log and bid history.
          </p>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search suppliers by name, contact or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-500 text-slate-200"
          />
        </div>

        <div className="flex gap-3">
          {/* Category Dropdown */}
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent border-none focus:outline-none text-xs text-slate-300 font-medium"
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent border-none focus:outline-none text-xs text-slate-300 font-medium"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid listing */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVendors.map((vendor) => (
          <div 
            key={vendor.id} 
            className="bg-slate-900 border border-slate-800 hover:border-slate-700/60 rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:shadow-xl transition"
          >
            {/* Header info */}
            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 hover:underline">
                      <Link href={`/vendors/${vendor.id}`}>{vendor.company_name}</Link>
                    </h3>
                    <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-full border border-slate-800 bg-slate-950 text-slate-400">
                      {vendor.category}
                    </span>
                  </div>
                </div>

                <button
                  disabled={!isOfficerOrAdmin}
                  onClick={() => toggleStatus(vendor.id, vendor.status)}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold border flex items-center gap-1 cursor-pointer transition
                    ${vendor.status === 'active' 
                      ? 'bg-emerald-950/20 border-emerald-800/60 text-emerald-400' 
                      : 'bg-red-950/20 border-red-800/60 text-red-400'
                    }
                  `}
                >
                  {vendor.status === 'active' ? (
                    <>
                      <CheckCircle className="w-3 h-3" />
                      Active
                    </>
                  ) : (
                    <>
                      <AlertOctagon className="w-3 h-3" />
                      Inactive
                    </>
                  )}
                </button>
              </div>

              {/* GST number */}
              <div className="text-[11px] text-slate-500 font-medium">
                GSTIN: <span className="text-slate-400">{vendor.gst_number || 'N/A'}</span>
              </div>
            </div>

            {/* Content contact detail details */}
            <div className="pt-2 border-t border-slate-800/60 space-y-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="font-medium text-slate-300">Contact:</span>
                <span>{vendor.contact_person}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                <span>{vendor.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span className="truncate">{vendor.email}</span>
              </div>
            </div>

            {/* Footer containing Rating & detailed link */}
            <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-amber-400 stroke-amber-400" />
                <span className="text-xs font-bold text-slate-200">{Number(vendor.rating).toFixed(1)}</span>
                <span className="text-[10px] text-slate-500">/5.0</span>
              </div>
              <Link
                href={`/vendors/${vendor.id}`}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition"
              >
                View History →
              </Link>
            </div>
          </div>
        ))}

        {filteredVendors.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 bg-slate-900 border border-slate-800 rounded-2xl">
            No registered suppliers matched your query.
          </div>
        )}
      </div>
    </div>
  );
}
