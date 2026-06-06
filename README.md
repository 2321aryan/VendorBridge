# VendorBridge ERP: Procurement & Vendor Management CRM

VendorBridge is an enterprise-grade ERP designed for managing Procurement, RFQ requisitions, Supplier Bidding matrices, Purchase Order generation, and Automated Invoicing. The application is styled with a modern, simple, light-themed Zoho/Odoo layout.

---

## 🚀 Getting Started

### 1. Installation

Install all required NPM packages:
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to access the secure ERP gateway.

---

## 🔑 Database Authentication & Credentials

VendorBridge runs entirely on live Supabase Authentication and database-driven role-based access control (RBAC). The following default seed accounts are pre-configured in the database for development and testing:

| Role | Username / Email | Password | Allowed Capabilities |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@vendorbridge.com` | `Admin@123` | Full access: manage global settings, analytics, system audits, and logs. |
| **Procurement Officer** | `officer@vendorbridge.com` | `Officer@123` | Sourcing access: create RFQs, invite vendors, issue PO contracts, and manage bills. |
| **Manager** | `manager@vendorbridge.com` | `Manager@123` | Financial access: approve or reject submitted quotations and authorize Purchase Orders. |
| **Vendor Partner** | `vendor@vendorbridge.com` | `Vendor@123` | Portal access: submit bid quotations, track delivery SLAs, and view invoices. |

---

## 🗄️ Supabase Database Setup

To hook the ERP up to a new database or sync schema changes:

1. Create a project at [Supabase](https://supabase.com).
2. Go to the **SQL Editor** in the Supabase Dashboard.
3. Copy the contents of the database migration file: [supabase/schema.sql](file:///d:/Download/Vendorr/supabase/schema.sql) and execute the query to set up tables, RLS policies, trigger profiles, and default roles.
4. Rename `.env.example` to `.env.local` and configure your environment variables:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   RESEND_API_KEY=your-optional-resend-key
   ```
5. Restart the server.

---

## 🛠️ Verification & Build Checks
Verify type safety and optimal bundle size by building for production:
```bash
npm run build
```
This builds and checks for zero TypeScript or ESLint errors.
