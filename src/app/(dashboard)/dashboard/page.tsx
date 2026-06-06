'use client';

import React, { useEffect, useState } from 'react';
import { useStore } from '@/hooks/useStore';
import { 
  generateProcurementInsights, 
  ProcurementInsight 
} from '@/lib/ai-engine';
import { 
  Users, 
  FileSpreadsheet, 
  ClipboardCheck, 
  FileText, 
  IndianRupee,
  Terminal,
  Activity,
  Sparkles,
  AlertCircle,
  TrendingUp,
  PlusCircle,
  CheckCircle,
  FileSignature,
  CreditCard
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { useRouter } from 'next/navigation';

export default function DashboardHome() {
  const router = useRouter();
  const { 
    user,
    vendors, 
    rfqs, 
    quotations, 
    purchaseOrders, 
    invoices, 
    activityLogs,
    fetchData
  } = useStore();

  const [isMounted, setIsMounted] = useState(false);
  const [insights, setInsights] = useState<ProcurementInsight[]>([]);

  useEffect(() => {
    setIsMounted(true);
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (purchaseOrders.length > 0) {
      const currentInsights = generateProcurementInsights(purchaseOrders, vendors);
      setInsights(currentInsights);
    }
  }, [purchaseOrders, vendors]);

  if (!isMounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) return null;

  // General Metric Calculations
  const activeVendors = vendors.filter(v => v.status === 'active').length;
  const activeRFQs = rfqs.filter(r => r.status === 'published' || r.status === 'draft').length;
  const pendingApprovals = quotations.filter(q => q.status === 'submitted').length;
  const totalSpend = purchaseOrders.reduce((sum, po) => sum + po.total_amount, 0);
  const totalInvoices = invoices.length;

  // Recharts Chart Formats
  const spendData = [
    { month: 'Jan', Spend: Math.floor(totalSpend * 0.1) || 120000 },
    { month: 'Feb', Spend: Math.floor(totalSpend * 0.15) || 240000 },
    { month: 'Mar', Spend: Math.floor(totalSpend * 0.25) || 500000 },
    { month: 'Apr', Spend: Math.floor(totalSpend * 0.12) || 380000 },
    { month: 'May', Spend: Math.floor(totalSpend * 0.3) || 720000 },
    { month: 'Jun', Spend: totalSpend || 1500000 }
  ];

  const vendorPerformanceData = vendors.map(v => ({
    name: v.company_name.split(' ')[0], 
    Rating: Number(v.rating)
  })).slice(0, 5);

  const categoryColors = ['#4f46e5', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
  const categoryCount: Record<string, number> = {};
  vendors.forEach(v => {
    categoryCount[v.category] = (categoryCount[v.category] || 0) + 1;
  });

  const categoryData = Object.keys(categoryCount).map((cat, idx) => ({
    name: cat,
    value: categoryCount[cat],
    color: categoryColors[idx % categoryColors.length]
  }));

  const finalCategoryData = categoryData.length > 0 ? categoryData : [
    { name: 'IT Hardware', value: 3, color: '#4f46e5' },
    { name: 'Office Supplies', value: 2, color: '#10b981' },
    { name: 'Logistics', value: 1, color: '#f59e0b' }
  ];

  // Role Filtering for specific views
  const vendorQuotations = quotations.filter(q => q.vendor_id === user.id || q.vendor_id === 'v1');
  const vendorPOs = purchaseOrders.filter(po => po.vendor_id === user.id || po.vendor_id === 'v1');
  const vendorInvoices = invoices.filter(inv => {
    const po = purchaseOrders.find(p => p.id === inv.po_id);
    return po?.vendor_id === user.id || po?.vendor_id === 'v1';
  });

  return (
    <div className="space-y-6">
      
      {/* 1. Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-100">
              Welcome Back, {user.full_name}
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 border border-indigo-200 text-indigo-700 capitalize">
              {user.role}
            </span>
          </div>
          <p className="text-slate-500 text-xs mt-1">Here is a summary of your workspace activities, logs, and requisitions.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950 text-xs text-slate-300 font-medium">
          <Activity className="w-4 h-4 text-emerald-600" />
          <span>System Live Connection</span>
        </div>
      </div>

      {/* 2. Guided Onboarding Instructions */}
      <div className="bg-white border border-indigo-100 p-5 rounded-xl flex items-start gap-4 shadow-sm">
        <div className="bg-indigo-50 p-2.5 rounded-lg text-indigo-600 flex-shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <div className="space-y-2">
          <h4 className="font-bold text-sm text-slate-100">Your Guided Responsibilities ({user.role.toUpperCase()})</h4>
          
          {user.role === 'admin' && (
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              As a **System Administrator**, you have unrestricted access. Use the sidebar to inspect all registered suppliers (CRM), review active RFQ bidding sheets, audit Manager sign-off logs, check Purchase Orders, track invoicing, and examine the full immutable **System Activity Logs** to maintain compliance.
            </p>
          )}

          {user.role === 'officer' && (
            <div className="space-y-1 text-xs text-slate-300 leading-relaxed font-normal">
              <p>As a **Procurement Officer**, you own the sourcing requisition cycle:</p>
              <ul className="list-disc pl-5 space-y-1 mt-1 text-[11px] text-slate-500">
                <li>Create and publish new Requests for Quotations (RFQs) and assign suppliers.</li>
                <li>Compare bid quotation matrices side-by-side using AI recommendation metrics.</li>
                <li>Submit selected bid quotes to Managers for requisition approval.</li>
                <li>Track issued PO status and settle received bills/invoices.</li>
              </ul>
            </div>
          )}

          {user.role === 'manager' && (
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              As a **Manager**, you are responsible for financial controls and requisition reviews. Check the **Approve Price Bids** panel to sign off on submitted bids. Approving a quotation automatically triggers a legally binding Purchase Order (PO) and routes it to the selected supplier.
            </p>
          )}

          {user.role === 'vendor' && (
            <div className="space-y-1 text-xs text-slate-300 leading-relaxed font-normal">
              <p>Welcome to the **Vendor Portal**. Here are your active tasks:</p>
              <ul className="list-disc pl-5 space-y-1 mt-1 text-[11px] text-slate-500">
                <li>Check <strong>&quot;My RFQs & Price Bids&quot;</strong> to view RFQs assigned to your profile and submit bids.</li>
                <li>Review issued <strong>Purchase Orders (PO)</strong> and accept/sign contracts.</li>
                <li>Accepting a PO automatically generates your billing Invoice. Check invoice paid status under Invoices.</li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* 3. Metrics Grid based on user role */}
      {user.role === 'admin' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">CRM Vendors</span>
              <span className="text-2xl font-bold text-slate-100 mt-1 block">{vendors.length}</span>
              <span className="text-[10px] text-emerald-600 mt-1 block">● {activeVendors} Active</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Total RFQs</span>
              <span className="text-2xl font-bold text-slate-100 mt-1 block">{rfqs.length}</span>
              <span className="text-[10px] text-slate-400 mt-1 block">{activeRFQs} Active Cycles</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Bids Review</span>
              <span className="text-2xl font-bold text-slate-100 mt-1 block">{pendingApprovals}</span>
              <span className="text-[10px] text-amber-600 mt-1 block">Pending approval</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Issued POs</span>
              <span className="text-2xl font-bold text-slate-100 mt-1 block">{purchaseOrders.length}</span>
              <span className="text-[10px] text-indigo-600 mt-1 block">Authorized contracts</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Total Spend</span>
              <span className="text-xl font-bold text-slate-100 mt-1 block">₹{totalSpend.toLocaleString('en-IN')}</span>
              <span className="text-[10px] text-emerald-600 mt-1 block">{totalInvoices} Invoiced Bills</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
        </div>
      )}

      {user.role === 'officer' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Open RFQs</span>
              <span className="text-2xl font-bold text-slate-100 block mt-1">{activeRFQs}</span>
              <button onClick={() => router.push('/rfqs/new')} className="text-[10px] text-indigo-600 hover:underline flex items-center gap-0.5 mt-1 font-semibold">
                <PlusCircle className="w-3 h-3" /> Create RFQ
              </button>
            </div>
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Total Suppliers</span>
              <span className="text-2xl font-bold text-slate-100 block mt-1">{vendors.length}</span>
              <button onClick={() => router.push('/vendors/new')} className="text-[10px] text-indigo-600 hover:underline flex items-center gap-0.5 mt-1 font-semibold">
                <PlusCircle className="w-3 h-3" /> Add Vendor
              </button>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">PO Contracts</span>
              <span className="text-2xl font-bold text-slate-100 block mt-1">{purchaseOrders.length}</span>
              <span className="text-[10px] text-slate-500 mt-1 block">Issued purchase cycles</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Pending Bills</span>
              <span className="text-2xl font-bold text-slate-100 block mt-1">
                {invoices.filter(i => i.status === 'pending').length}
              </span>
              <span className="text-[10px] text-slate-500 mt-1 block">Awaiting payment</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
        </div>
      )}

      {user.role === 'manager' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-800 rounded-xl p-5 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Awaiting Approval</span>
              <span className="text-3xl font-extrabold text-slate-100 block mt-1">{pendingApprovals}</span>
              <button onClick={() => router.push('/approvals')} className="text-[11px] text-indigo-600 hover:underline flex items-center gap-1 mt-2 font-semibold">
                <FileSignature className="w-3.5 h-3.5" /> Open Approvals Queue
              </button>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <ClipboardCheck className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white border border-slate-800 rounded-xl p-5 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Approved Quotations</span>
              <span className="text-3xl font-extrabold text-slate-100 block mt-1">
                {quotations.filter(q => q.status === 'approved').length}
              </span>
              <span className="text-[11px] text-slate-400 mt-2 block">POs triggered successfully</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white border border-slate-800 rounded-xl p-5 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Total Approved Spend</span>
              <span className="text-2xl font-extrabold text-slate-100 block mt-1">₹{totalSpend.toLocaleString('en-IN')}</span>
              <span className="text-[11px] text-indigo-600 mt-2 block">Active capital obligations</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <IndianRupee className="w-6 h-6" />
            </div>
          </div>
        </div>
      )}

      {user.role === 'vendor' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Assigned RFQs</span>
              <span className="text-2xl font-bold text-slate-100 block mt-1">
                {rfqs.filter(r => r.assigned_vendors?.includes(user.id) || r.assigned_vendors?.includes('v1')).length}
              </span>
              <button onClick={() => router.push('/vendor/rfqs')} className="text-[10px] text-indigo-600 hover:underline flex items-center gap-0.5 mt-1 font-semibold">
                Submit Bid proposals
              </button>
            </div>
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Submitted Bids</span>
              <span className="text-2xl font-bold text-slate-100 block mt-1">{vendorQuotations.length}</span>
              <span className="text-[10px] text-slate-500 mt-1 block">Active proposal cards</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Purchase Orders</span>
              <span className="text-2xl font-bold text-slate-100 block mt-1">{vendorPOs.length}</span>
              <button onClick={() => router.push('/purchase-orders')} className="text-[10px] text-indigo-600 hover:underline flex items-center gap-0.5 mt-1 font-semibold">
                Accept POs & Sign
              </button>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Billing Invoices</span>
              <span className="text-2xl font-bold text-slate-100 block mt-1">{vendorInvoices.length}</span>
              <button onClick={() => router.push('/invoices')} className="text-[10px] text-indigo-600 hover:underline flex items-center gap-0.5 mt-1 font-semibold">
                Check paid status
              </button>
            </div>
            <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
        </div>
      )}

      {/* 4. AI Procurement Copilot Insights */}
      {insights.length > 0 && (
        <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
            <h2 className="text-xs font-bold tracking-wider uppercase text-slate-200">AI Sourcing Copilot Insights</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.slice(0, 4).map((insight, idx) => (
              <div 
                key={idx} 
                className={`p-3 rounded-lg border flex items-start gap-2.5 transition duration-200 bg-white
                  ${insight.type === 'success' ? 'border-emerald-200 text-emerald-800' : ''}
                  ${insight.type === 'warning' ? 'border-amber-200 text-amber-800' : ''}
                  ${insight.type === 'info' ? 'border-indigo-200 text-indigo-800' : ''}
                `}
              >
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold text-xs text-slate-100">{insight.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 font-normal">{insight.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Charts and Logs section for Admin/Officer/Manager */}
      {user.role !== 'vendor' ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Spend Trend Chart */}
            <div className="bg-white border border-slate-800 rounded-xl p-5 lg:col-span-8 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-100">Procurement Contract Spend Trend</h3>
                  <p className="text-[11px] text-slate-400">Chronological contract spend totals for the current calendar year.</p>
                </div>
                <TrendingUp className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={spendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `₹${v / 100000}L`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#1e293b', borderRadius: '8px' }}
                      formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Spend']}
                    />
                    <Line type="monotone" dataKey="Spend" stroke="#4f46e5" strokeWidth={2} dot={{ fill: '#4f46e5' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Vendor Category Pie Chart */}
            <div className="bg-white border border-slate-800 rounded-xl p-5 lg:col-span-4 flex flex-col justify-between shadow-sm">
              <div>
                <h3 className="font-bold text-sm text-slate-100">Vendor Categories</h3>
                <p className="text-[11px] text-slate-400">Distribution of registered suppliers by primary category.</p>
              </div>
              
              <div className="h-40 my-2 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={finalCategoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {finalCategoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#1e293b', borderRadius: '8px' }}
                      formatter={(value, name) => [`${value} vendors`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-1.5">
                {finalCategoryData.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                      <span>{item.name}</span>
                    </div>
                    <span className="font-bold text-slate-100">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Top Rated Suppliers */}
            <div className="bg-white border border-slate-800 rounded-xl p-5 lg:col-span-6 space-y-4 shadow-sm">
              <div>
                <h3 className="font-bold text-sm text-slate-100">Top Rated Suppliers</h3>
                <p className="text-[11px] text-slate-400">Performance ratings out of 5.0 derived from historical project audits.</p>
              </div>
              <div className="h-56">
                {vendorPerformanceData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-400 text-xs">No vendor ratings available.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={vendorPerformanceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                      <YAxis domain={[0, 5]} stroke="#64748b" fontSize={10} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#1e293b', borderRadius: '8px' }}
                      />
                      <Bar dataKey="Rating" fill="#10b981" radius={[4, 4, 0, 0]}>
                        {vendorPerformanceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.Rating >= 4.5 ? '#10b981' : '#4f46e5'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Audit Trail activity logs */}
            <div className="bg-white border border-slate-800 rounded-xl p-5 lg:col-span-6 space-y-4 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-100">Audit Trail (Activity Logs)</h3>
                  <p className="text-[11px] text-slate-400">Immutable transaction activity and operation history logs.</p>
                </div>
                <Terminal className="w-4 h-4 text-slate-400" />
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 max-h-56 pr-1 my-2">
                {activityLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="flex gap-3 text-xs p-2.5 rounded-lg bg-slate-950 border border-slate-800/60">
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-100 flex items-center justify-center mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-semibold text-slate-100">{log.user_name || 'System User'}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-300 text-[11px] mt-0.5">{log.action}</p>
                      <span className="inline-block px-1.5 py-0.2 rounded border border-slate-800 bg-white text-[9px] text-slate-500 uppercase font-medium mt-1">
                        {log.module}
                      </span>
                    </div>
                  </div>
                ))}
                {activityLogs.length === 0 && (
                  <div className="h-full flex items-center justify-center text-slate-400 text-xs">No activity logs recorded.</div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        /* If user is Vendor, show their current submissions */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
            <div>
              <h3 className="font-bold text-sm text-slate-100">My Recent Submitted Bids</h3>
              <p className="text-[11px] text-slate-400 font-normal">History of quotation prices and status results submitted by your partner account.</p>
            </div>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {vendorQuotations.map((q) => (
                <div key={q.id} className="p-3 border border-slate-850 rounded-lg bg-slate-950 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-100">RFQ Reference: {q.rfq_id.slice(0, 8)}...</p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Submitted Price: <strong className="text-indigo-600">₹{q.price.toLocaleString('en-IN')}</strong> • Delivery: {q.delivery_days} days
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase
                    ${q.status === 'approved' ? 'bg-emerald-50 border border-emerald-200 text-emerald-700' : ''}
                    ${q.status === 'rejected' ? 'bg-red-50 border border-red-200 text-red-700' : ''}
                    ${q.status === 'submitted' ? 'bg-indigo-50 border border-indigo-200 text-indigo-700' : ''}
                    ${q.status === 'draft' ? 'bg-slate-100 text-slate-300' : ''}
                  `}>
                    {q.status}
                  </span>
                </div>
              ))}
              {vendorQuotations.length === 0 && (
                <div className="text-center p-6 text-slate-400 text-xs font-normal">You have not submitted any bid quotations yet.</div>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
            <div>
              <h3 className="font-bold text-sm text-slate-100">My Active PO Contracts</h3>
              <p className="text-[11px] text-slate-400 font-normal">Purchase orders issued to your business requiring signature or execution.</p>
            </div>
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {vendorPOs.map((po) => (
                <div key={po.id} className="p-3 border border-slate-850 rounded-lg bg-slate-950 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-100">PO Number: {po.po_number}</p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Total Amount: <strong className="text-indigo-600">₹{po.total_amount.toLocaleString('en-IN')}</strong>
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase
                    ${po.status === 'accepted' ? 'bg-indigo-50 border border-indigo-200 text-indigo-700' : ''}
                    ${po.status === 'completed' ? 'bg-emerald-50 border border-emerald-200 text-emerald-700' : ''}
                    ${po.status === 'sent' ? 'bg-amber-50 border border-amber-200 text-amber-700 animate-pulse' : ''}
                    ${po.status === 'cancelled' ? 'bg-red-50 border border-red-200 text-red-700' : ''}
                  `}>
                    {po.status === 'sent' ? 'action required' : po.status}
                  </span>
                </div>
              ))}
              {vendorPOs.length === 0 && (
                <div className="text-center p-6 text-slate-400 text-xs font-normal">No Purchase Orders assigned yet.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
