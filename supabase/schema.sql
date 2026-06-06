-- -----------------------------------------------------------------------------
-- CLEANUP PREVIOUS SCHEMA (Cascade Drop)
-- -----------------------------------------------------------------------------
drop trigger if exists on_auth_user_created on auth.users cascade;
drop function if exists public.handle_new_user() cascade;
drop function if exists public.log_activity(uuid, text, text) cascade;

drop table if exists public.notifications cascade;
drop table if exists public.activity_logs cascade;
drop table if exists public.invoices cascade;
drop table if exists public.purchase_orders cascade;
drop table if exists public.approvals cascade;
drop table if exists public.quotation_items cascade;
drop table if exists public.quotations cascade;
drop table if exists public.rfq_vendors cascade;
drop table if exists public.rfq_items cascade;
drop table if exists public.rfqs cascade;
drop table if exists public.vendors cascade;
drop table if exists public.profiles cascade;

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Profiles (extending auth.users)
create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text,
    email text,
    role text check (role in ('admin', 'officer', 'vendor', 'manager')),
    created_at timestamp with time zone default now()
);

-- Enable RLS on Profiles
alter table public.profiles enable row level security;

-- Create trigger function to sync new auth.users to public.profiles
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'officer')
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    email = excluded.email,
    role = excluded.role;
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to execute after a new auth.user is created
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Vendors CRM
create table if not exists public.vendors (
    id uuid primary key default gen_random_uuid(),
    company_name text not null,
    category text,
    gst_number text,
    contact_person text,
    phone text,
    email text unique,
    status text check (status in ('active', 'inactive', 'suspended')) default 'active',
    rating numeric check (rating >= 0 and rating <= 5) default 5.0,
    profile_id uuid references public.profiles(id) on delete set null,
    created_at timestamp with time zone default now()
);

-- Enable RLS on Vendors
alter table public.vendors enable row level security;

-- 3. RFQs (Requests for Quotation)
create table if not exists public.rfqs (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    description text,
    quantity integer default 1,
    deadline date not null,
    attachment_url text,
    status text check (status in ('draft', 'published', 'closed', 'approved')) default 'draft',
    created_by uuid references public.profiles(id) on delete set null,
    created_at timestamp with time zone default now()
);

-- Enable RLS on RFQs
alter table public.rfqs enable row level security;

-- RFQ Items (supporting multiple items per RFQ)
create table if not exists public.rfq_items (
    id uuid primary key default gen_random_uuid(),
    rfq_id uuid references public.rfqs(id) on delete cascade,
    item_name text not null,
    quantity integer not null default 1,
    unit text,
    created_at timestamp with time zone default now()
);

alter table public.rfq_items enable row level security;

-- 4. RFQ Vendors (Many-to-many relationship mapping RFQs to Vendors)
create table if not exists public.rfq_vendors (
    id uuid primary key default gen_random_uuid(),
    rfq_id uuid references public.rfqs(id) on delete cascade,
    vendor_id uuid references public.vendors(id) on delete cascade,
    unique(rfq_id, vendor_id)
);

alter table public.rfq_vendors enable row level security;

-- 5. Quotations
create table if not exists public.quotations (
    id uuid primary key default gen_random_uuid(),
    rfq_id uuid references public.rfqs(id) on delete cascade,
    vendor_id uuid references public.vendors(id) on delete cascade,
    price numeric not null default 0.0,
    delivery_days integer not null default 1,
    notes text,
    status text check (status in ('draft', 'submitted', 'approved', 'rejected')) default 'draft',
    submitted_at timestamp with time zone,
    created_at timestamp with time zone default now()
);

-- Enable RLS on Quotations
alter table public.quotations enable row level security;

-- Quotation Items
create table if not exists public.quotation_items (
    id uuid primary key default gen_random_uuid(),
    quotation_id uuid references public.quotations(id) on delete cascade,
    rfq_item_id uuid references public.rfq_items(id) on delete cascade,
    unit_price numeric not null default 0.0,
    total_price numeric not null default 0.0
);

alter table public.quotation_items enable row level security;

-- 6. Approvals (Workflow tracking)
create table if not exists public.approvals (
    id uuid primary key default gen_random_uuid(),
    quotation_id uuid references public.quotations(id) on delete cascade,
    manager_id uuid references public.profiles(id) on delete set null,
    remarks text,
    status text check (status in ('pending', 'approved', 'rejected')) default 'pending',
    approved_at timestamp with time zone,
    created_at timestamp with time zone default now()
);

alter table public.approvals enable row level security;

-- 7. Purchase Orders
create table if not exists public.purchase_orders (
    id uuid primary key default gen_random_uuid(),
    po_number text unique not null,
    quotation_id uuid references public.quotations(id) on delete set null,
    vendor_id uuid references public.vendors(id) on delete set null,
    total_amount numeric not null default 0.0,
    status text check (status in ('draft', 'sent', 'accepted', 'completed', 'cancelled')) default 'draft',
    created_at timestamp with time zone default now()
);

alter table public.purchase_orders enable row level security;

-- 8. Invoices
create table if not exists public.invoices (
    id uuid primary key default gen_random_uuid(),
    invoice_number text unique not null,
    po_id uuid references public.purchase_orders(id) on delete set null,
    tax numeric not null default 0.0,
    total numeric not null default 0.0,
    pdf_url text,
    status text check (status in ('pending', 'paid', 'cancelled')) default 'pending',
    created_at timestamp with time zone default now()
);

alter table public.invoices enable row level security;

-- 9. Activity Logs (Audit Trail)
create table if not exists public.activity_logs (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles(id) on delete set null,
    action text not null,
    module text not null,
    created_at timestamp with time zone default now()
);

alter table public.activity_logs enable row level security;

-- 10. Notifications (Real-time events)
create table if not exists public.notifications (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.profiles(id) on delete cascade,
    title text not null,
    message text not null,
    read boolean default false,
    created_at timestamp with time zone default now()
);

alter table public.notifications enable row level security;


--------------------------------------------------------------------------------
-- TRIGGERS & FUNCTIONS
--------------------------------------------------------------------------------

-- Trigger function to automatically create a profile after signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  -- Auto-confirm the user's email programmatically
  update auth.users
  set email_confirmed_at = now()
  where id = new.id;

  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'officer')
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    email = excluded.email,
    role = excluded.role;
  return new;
end;
$$ language plpgsql security definer;

-- Trigger deployment
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Auto-confirm any existing users who signed up before this trigger was deployed
update auth.users
set email_confirmed_at = now()
where email_confirmed_at is null;

-- Trigger to automatically create logs
create or replace function public.log_activity(
  user_uuid uuid,
  act text,
  mod text
) returns void as $$
begin
  insert into public.activity_logs(user_id, action, module)
  values (user_uuid, act, mod);
end;
$$ language plpgsql security definer;


--------------------------------------------------------------------------------
-- ROW LEVEL SECURITY POLICIES (Permissive for Local/Dev Testing)
--------------------------------------------------------------------------------

-- Clean up any old strict policies if they exist
drop policy if exists "Allow read access to authenticated users" on public.profiles;
drop policy if exists "Allow profiles to update their own profile" on public.profiles;
drop policy if exists "Allow select to authenticated users for vendors" on public.vendors;
drop policy if exists "Allow write to admin and officer roles for vendors" on public.vendors;
drop policy if exists "Allow select to all authenticated users for rfqs" on public.rfqs;
drop policy if exists "Allow write to admin and officer roles for rfqs" on public.rfqs;
drop policy if exists "Allow select to all authenticated users for rfq_items" on public.rfq_items;
drop policy if exists "Allow write to admin and officer roles for rfq_items" on public.rfq_items;
drop policy if exists "Allow select to all authenticated users for rfq_vendors" on public.rfq_vendors;
drop policy if exists "Allow write to admin and officer roles for rfq_vendors" on public.rfq_vendors;
drop policy if exists "Allow select to admin, officer, manager and vendor of same email" on public.quotations;
drop policy if exists "Allow insert/update to vendors and officers/admins" on public.quotations;
drop policy if exists "Allow select to quotations participants" on public.quotation_items;
drop policy if exists "Allow write to quotations participants" on public.quotation_items;
drop policy if exists "Allow select to all authenticated users for approvals" on public.approvals;
drop policy if exists "Allow manager and admin to insert/update approvals" on public.approvals;
drop policy if exists "Allow select to all authenticated users for purchase_orders" on public.purchase_orders;
drop policy if exists "Allow insert/update to admin and officer for purchase_orders" on public.purchase_orders;
drop policy if exists "Allow select to all authenticated users for invoices" on public.invoices;
drop policy if exists "Allow insert/update to admin and officer for invoices" on public.invoices;
drop policy if exists "Allow read to all authenticated for logs" on public.activity_logs;
drop policy if exists "Allow inserts to everyone authenticated" on public.activity_logs;
drop policy if exists "Allow select and update to notification owner" on public.notifications;

-- Clean up new policies if re-running
drop policy if exists "Allow all to profiles" on public.profiles;
drop policy if exists "Allow all to vendors" on public.vendors;
drop policy if exists "Allow all to rfqs" on public.rfqs;
drop policy if exists "Allow all to rfq_items" on public.rfq_items;
drop policy if exists "Allow all to rfq_vendors" on public.rfq_vendors;
drop policy if exists "Allow all to quotations" on public.quotations;
drop policy if exists "Allow all to quotation_items" on public.quotation_items;
drop policy if exists "Allow all to approvals" on public.approvals;
drop policy if exists "Allow all to purchase_orders" on public.purchase_orders;
drop policy if exists "Allow all to invoices" on public.invoices;
drop policy if exists "Allow all to logs" on public.activity_logs;
drop policy if exists "Allow all to notifications" on public.notifications;

-- Profiles Policies
create policy "Allow all to profiles" on public.profiles for all using (true);

-- Vendors Policies
create policy "Allow all to vendors" on public.vendors for all using (true);

-- RFQs Policies
create policy "Allow all to rfqs" on public.rfqs for all using (true);

-- RFQ Items Policies
create policy "Allow all to rfq_items" on public.rfq_items for all using (true);

-- RFQ Vendors Policies
create policy "Allow all to rfq_vendors" on public.rfq_vendors for all using (true);

-- Quotations Policies
create policy "Allow all to quotations" on public.quotations for all using (true);

-- Quotation Items Policies
create policy "Allow all to quotation_items" on public.quotation_items for all using (true);

-- Approvals Policies
create policy "Allow all to approvals" on public.approvals for all using (true);

-- Purchase Orders Policies
create policy "Allow all to purchase_orders" on public.purchase_orders for all using (true);

-- Invoices Policies
create policy "Allow all to invoices" on public.invoices for all using (true);

-- Activity Logs Policies
create policy "Allow all to logs" on public.activity_logs for all using (true);

-- Notifications Policies
create policy "Allow all to notifications" on public.notifications for all using (true);



--------------------------------------------------------------------------------
-- STORAGE BUCKETS SETUP
--------------------------------------------------------------------------------

-- Enable Storage buckets by inserting into storage.buckets table
insert into storage.buckets (id, name, public)
values 
  ('rfq-attachments', 'rfq-attachments', true),
  ('quotation-files', 'quotation-files', true),
  ('invoice-pdfs', 'invoice-pdfs', true)
on conflict (id) do nothing;

-- Clean up storage policies if re-running
drop policy if exists "Allow public read access to storage objects" on storage.objects;
drop policy if exists "Allow authenticated users to upload files" on storage.objects;
drop policy if exists "Allow owner to update/delete files" on storage.objects;

-- Storage Policies
create policy "Allow public read access to storage objects"
  on storage.objects for select using (true);

create policy "Allow authenticated users to upload files"
  on storage.objects for insert with check (auth.role() = 'authenticated');

create policy "Allow owner to update/delete files"
  on storage.objects for all using (auth.uid() = owner);


--------------------------------------------------------------------------------
-- REALTIME REPLICATION CONFIG
--------------------------------------------------------------------------------

-- Enable realtime for tables
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.rfqs;
alter publication supabase_realtime add table public.quotations;
alter publication supabase_realtime add table public.purchase_orders;
alter publication supabase_realtime add table public.invoices;
alter publication supabase_realtime add table public.activity_logs;
