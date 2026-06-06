import { create } from 'zustand';
import { supabase } from '@/lib/supabase';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: 'admin' | 'officer' | 'manager' | 'vendor';
}

export interface Vendor {
  id: string;
  company_name: string;
  category: string;
  gst_number: string;
  contact_person: string;
  phone: string;
  email: string;
  status: 'active' | 'inactive' | 'suspended';
  rating: number;
  profile_id?: string;
  created_at: string;
}

export interface RFQ {
  id: string;
  title: string;
  description: string;
  quantity: number;
  deadline: string;
  attachment_url: string;
  status: 'draft' | 'published' | 'closed' | 'approved';
  created_by: string;
  created_at: string;
  items?: RFQItem[];
  assigned_vendors?: string[]; // Vendor IDs
}

export interface RFQItem {
  id: string;
  rfq_id: string;
  item_name: string;
  quantity: number;
  unit: string;
}

export interface Quotation {
  id: string;
  rfq_id: string;
  vendor_id: string;
  price: number;
  delivery_days: number;
  notes: string;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  submitted_at?: string;
  created_at: string;
  company_name?: string; // hydrated
  rating?: number;       // hydrated
}

export interface Approval {
  id: string;
  quotation_id: string;
  manager_id: string;
  remarks: string;
  status: 'pending' | 'approved' | 'rejected';
  approved_at?: string;
  created_at: string;
}

export interface PurchaseOrder {
  id: string;
  po_number: string;
  quotation_id: string;
  vendor_id: string;
  total_amount: number;
  status: 'draft' | 'sent' | 'accepted' | 'completed' | 'cancelled';
  created_at: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  po_id: string;
  tax: number;
  total: number;
  pdf_url?: string;
  status: 'pending' | 'paid' | 'cancelled';
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  module: string;
  created_at: string;
  user_name?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

interface ERPState {
  user: Profile | null;
  loading: boolean;
  vendors: Vendor[];
  rfqs: RFQ[];
  quotations: Quotation[];
  approvals: Approval[];
  purchaseOrders: PurchaseOrder[];
  invoices: Invoice[];
  activityLogs: ActivityLog[];
  notifications: Notification[];

  // Actions
  setUser: (user: Profile | null) => void;
  fetchData: () => Promise<void>;
  
  // Mutations
  addVendor: (vendor: Omit<Vendor, 'id' | 'created_at'>) => Promise<void>;
  updateVendor: (id: string, vendor: Partial<Vendor>) => Promise<void>;
  addRFQ: (rfq: Omit<RFQ, 'id' | 'created_at' | 'created_by'>, items: Omit<RFQItem, 'id' | 'rfq_id'>[], assignedVendors: string[]) => Promise<void>;
  updateRFQStatus: (id: string, status: RFQ['status']) => Promise<void>;
  submitQuotation: (quotation: Omit<Quotation, 'id' | 'created_at' | 'submitted_at'>) => Promise<void>;
  addApproval: (approval: Omit<Approval, 'id' | 'created_at'>) => Promise<void>;
  addPurchaseOrder: (po: Omit<PurchaseOrder, 'id' | 'created_at'>) => Promise<void>;
  addInvoice: (invoice: Omit<Invoice, 'id' | 'created_at'>) => Promise<void>;
  updatePOStatus: (id: string, status: PurchaseOrder['status']) => Promise<void>;
  payInvoice: (id: string) => Promise<void>;
  addNotification: (title: string, message: string, userId?: string) => Promise<void>;
  markNotificationRead: (id: string) => void;
  addActivityLog: (action: string, module: string) => Promise<void>;
}

export const useStore = create<ERPState>((set, get) => ({
  user: null,
  loading: false,
  vendors: [],
  rfqs: [],
  quotations: [],
  approvals: [],
  purchaseOrders: [],
  invoices: [],
  activityLogs: [],
  notifications: [],

  setUser: (user) => set({ user }),

  fetchData: async () => {
    set({ loading: true });
    try {
      // Check current session
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        if (profile) {
          set({ user: profile });
        }
      }

      // Fetch from Supabase
      const { data: vendors } = await supabase.from('vendors').select('*');
      const { data: rfqs } = await supabase.from('rfqs').select('*, rfq_items(*)');
      const { data: quotations } = await supabase.from('quotations').select('*');
      const { data: approvals } = await supabase.from('approvals').select('*');
      const { data: pos } = await supabase.from('purchase_orders').select('*');
      const { data: invoices } = await supabase.from('invoices').select('*');
      const { data: logs } = await supabase.from('activity_logs').select('*');
      const { data: notifications } = await supabase.from('notifications').select('*');

      // Hydrate company details to quotations
      const hydratedQuotations = quotations?.map(q => {
        const v = vendors?.find(vend => vend.id === q.vendor_id);
        return {
          ...q,
          company_name: v?.company_name || 'Unknown Vendor',
          rating: Number(v?.rating || 0)
        };
      }) || [];

      // Fetch profile names for activity logs
      const { data: profiles } = await supabase.from('profiles').select('id, full_name');
      const hydratedLogs = logs?.map(l => {
        const p = profiles?.find(prof => prof.id === l.user_id);
        return {
          ...l,
          user_name: p?.full_name || 'System User'
        };
      }) || [];

      set({
        vendors: vendors || [],
        rfqs: rfqs || [],
        quotations: hydratedQuotations,
        approvals: approvals || [],
        purchaseOrders: pos || [],
        invoices: invoices || [],
        activityLogs: hydratedLogs,
        notifications: notifications || [],
      });
    } catch (e) {
      console.error('Fetch error:', e);
    } finally {
      set({ loading: false });
    }
  },

  addVendor: async (vendorData) => {
    const { error } = await supabase.from('vendors').insert([vendorData]);
    if (error) throw error;
    await get().fetchData();
    get().addActivityLog(`Created vendor: ${vendorData.company_name}`, 'Vendors');
  },

  updateVendor: async (id, updatedFields) => {
    const { error } = await supabase.from('vendors').update(updatedFields).eq('id', id);
    if (error) throw error;
    await get().fetchData();
    get().addActivityLog(`Updated vendor profile for ID: ${id}`, 'Vendors');
  },

  addRFQ: async (rfqData, itemsData, assignedVendors) => {
    const { user } = get();
    const createdBy = user?.id || 'u1';
    
    const { data: rfqRow, error: rfqErr } = await supabase
      .from('rfqs')
      .insert([{ ...rfqData, created_by: createdBy }])
      .select()
      .single();
    
    if (rfqErr) throw rfqErr;

    const rfqId = rfqRow.id;
    const formattedItems = itemsData.map(item => ({ ...item, rfq_id: rfqId }));
    const { error: itemsErr } = await supabase.from('rfq_items').insert(formattedItems);
    if (itemsErr) throw itemsErr;

    const formattedVendors = assignedVendors.map(vid => ({ rfq_id: rfqId, vendor_id: vid }));
    const { error: vendorsErr } = await supabase.from('rfq_vendors').insert(formattedVendors);
    if (vendorsErr) throw vendorsErr;

    await get().fetchData();
    get().addActivityLog(`Published new RFQ: ${rfqData.title}`, 'RFQs');
  },

  updateRFQStatus: async (id, status) => {
    const { error } = await supabase.from('rfqs').update({ status }).eq('id', id);
    if (error) throw error;
    await get().fetchData();
    get().addActivityLog(`Updated RFQ status to ${status} for RFQ: ${id}`, 'RFQs');
  },

  submitQuotation: async (quotationData) => {
    const { error } = await supabase.from('quotations').insert([quotationData]);
    if (error) throw error;
    await get().fetchData();
    get().addActivityLog(`Submitted Quotation for RFQ: ${quotationData.rfq_id}`, 'Quotations');
  },

  addApproval: async (approvalData) => {
    const { user } = get();
    const managerId = user?.id || 'manager-id';
    
    const { error } = await supabase.from('approvals').insert([{ ...approvalData, manager_id: managerId }]);
    if (error) throw error;
    
    // Update quotation status in database
    const quoteStatus = approvalData.status === 'approved' ? 'approved' : 'rejected';
    await supabase.from('quotations').update({ status: quoteStatus }).eq('id', approvalData.quotation_id);

    // Auto PO generation on approval
    if (approvalData.status === 'approved') {
      const { data: quote } = await supabase.from('quotations').select('*').eq('id', approvalData.quotation_id).single();
      if (quote) {
        const poNumber = `PO-2026-000${Math.floor(1000 + Math.random() * 9000)}`;
        await supabase.from('purchase_orders').insert([{
          po_number: poNumber,
          quotation_id: quote.id,
          vendor_id: quote.vendor_id,
          total_amount: quote.price,
          status: 'sent'
        }]);
      }
    }

    await get().fetchData();
    get().addActivityLog(`Manager ${approvalData.status} quotation ID: ${approvalData.quotation_id}`, 'Approvals');
  },

  addPurchaseOrder: async (poData) => {
    const { error } = await supabase.from('purchase_orders').insert([poData]);
    if (error) throw error;
    await get().fetchData();
    get().addActivityLog(`Generated Purchase Order: ${poData.po_number}`, 'Purchase Orders');
  },

  addInvoice: async (invoiceData) => {
    const { error } = await supabase.from('invoices').insert([invoiceData]);
    if (error) throw error;
    await get().fetchData();
    get().addActivityLog(`Generated Invoice: ${invoiceData.invoice_number}`, 'Invoices');
  },

  updatePOStatus: async (id, status) => {
    const { error } = await supabase.from('purchase_orders').update({ status }).eq('id', id);
    if (error) throw error;

    // Auto Invoice generation if PO is accepted
    if (status === 'accepted') {
      const { data: po } = await supabase.from('purchase_orders').select('*').eq('id', id).single();
      if (po) {
        const invoiceNumber = `INV-2026-000${Math.floor(1000 + Math.random() * 9000)}`;
        await supabase.from('invoices').insert([{
          invoice_number: invoiceNumber,
          po_id: po.id,
          tax: Number((po.total_amount * 0.18).toFixed(2)),
          total: Number((po.total_amount * 1.18).toFixed(2)),
          status: 'pending'
        }]);
      }
    }

    await get().fetchData();
    get().addActivityLog(`Updated Purchase Order Status to: ${status} for ID: ${id}`, 'Purchase Orders');
  },

  payInvoice: async (id) => {
    const { error } = await supabase.from('invoices').update({ status: 'paid' }).eq('id', id);
    if (error) throw error;
    await get().fetchData();
    get().addActivityLog(`Paid Invoice ID: ${id}`, 'Invoices');
  },

  addNotification: async (title, message, userId) => {
    const { user } = get();
    const finalUserId = userId || user?.id || 'u1';
    
    await supabase.from('notifications').insert([{
      user_id: finalUserId,
      title,
      message
    }]);
  },

  markNotificationRead: (id) => {
    const { notifications } = get();
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    set({ notifications: updated });
    supabase.from('notifications').update({ read: true }).eq('id', id).then();
  },

  addActivityLog: async (action, module) => {
    const { user } = get();
    const userId = user?.id;
    if (!userId) return;

    await supabase.from('activity_logs').insert([{
      user_id: userId,
      action,
      module
    }]);
  }
}));
