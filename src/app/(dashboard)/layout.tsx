'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/lib/supabase';
import { 
  LayoutDashboard, 
  Users, 
  FileCheck, 
  FileSpreadsheet, 
  FileSignature, 
  CreditCard, 
  Terminal, 
  Bell, 
  ChevronDown, 
  LogOut, 
  Menu, 
  X,
  AlertCircle,
  Database
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { 
    user, 
    setUser,
    notifications, 
    markNotificationRead, 
    fetchData 
  } = useStore();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (!user) {
    if (typeof window !== 'undefined') {
      router.push('/');
    }
    return null;
  }

  // Sidebar Links based on Role
  const navigationItems = [
    { name: 'Dashboard Home', href: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'officer', 'manager', 'vendor'] },
    { name: 'Suppliers (Vendors)', href: '/vendors', icon: Users, roles: ['admin', 'officer'] },
    { name: 'Requests for Price (RFQs)', href: '/rfqs', icon: FileSpreadsheet, roles: ['admin', 'officer'] },
    { name: 'My RFQs & Price Bids', href: '/vendor/rfqs', icon: FileSpreadsheet, roles: ['vendor'] },
    { name: 'Approve Price Bids', href: '/approvals', icon: FileSignature, roles: ['admin', 'manager'] },
    { name: 'Purchase Orders (PO)', href: '/purchase-orders', icon: FileCheck, roles: ['admin', 'officer', 'vendor'] },
    { name: 'Invoices (Bills)', href: '/invoices', icon: CreditCard, roles: ['admin', 'officer', 'vendor'] },
    { name: 'Activity History (Logs)', href: '/logs', icon: Terminal, roles: ['admin'] },
  ];

  const filteredNav = navigationItems.filter(item => item.roles.includes(user.role));
  const unreadNotifications = notifications.filter(n => !n.read && (n.user_id === user.id || user.role === 'admin' || user.role === 'officer'));

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.error('Sign out error:', e);
    }
    setUser(null);
    router.push('/');
  };

  // Determine path protection
  const currentItem = navigationItems.find(item => {
    if (item.href === '/dashboard') {
      return pathname === '/dashboard';
    }
    return pathname.startsWith(item.href);
  });

  const isAuthorized = !currentItem || currentItem.roles.includes(user.role);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between z-50 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-1.5 rounded text-white">
            <LayoutDashboard className="w-4 h-4" />
          </div>
          <span className="font-bold text-base text-slate-100">VendorBridge</span>
        </div>
        <div className="flex items-center gap-3">
          {/* Notifications bell */}
          <button 
            onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
            className="relative p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifications.length > 0 && (
              <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-red-500"></span>
            )}
          </button>
          
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 w-64 bg-slate-900 border-r border-slate-800 flex flex-col z-40 transition-transform duration-300 md:translate-x-0 md:static shadow-sm
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Sidebar Brand Header */}
        <div className="px-6 py-5 border-b border-slate-850 hidden md:flex items-center gap-2">
          <div className="bg-indigo-600 p-1.5 rounded text-white">
            <LayoutDashboard className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg text-slate-100">
            VendorBridge
          </span>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {filteredNav.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition duration-150
                  ${isActive 
                    ? 'bg-indigo-50 text-indigo-700 font-semibold' 
                    : 'text-slate-400 hover:bg-slate-850 hover:text-slate-100'
                  }
                `}
              >
                <item.icon className="w-4 h-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer Details */}
        <div className="p-4 border-t border-slate-850 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm uppercase">
              {user.full_name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-100 truncate">{user.full_name}</p>
              <p className="text-[10px] text-slate-400 truncate capitalize font-medium">{user.role} role</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Top Header Navbar */}
        <header className="hidden md:flex bg-slate-900 border-b border-slate-800 h-16 items-center justify-between px-6 z-30 shadow-sm">
          {/* Connection Status Badge */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 text-xs font-medium">
              <Database className="w-3.5 h-3.5" />
              Supabase Live Database
            </div>
          </div>

          {/* Right Header Navigation Widgets */}
          <div className="flex items-center gap-4">
            {/* Realtime Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850 transition"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 rounded-full bg-red-500 text-white text-[9px] font-bold px-1 flex items-center justify-center">
                    {unreadNotifications.length}
                  </span>
                )}
              </button>

              {/* Notification Overlay Menu */}
              {notifDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifDropdownOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-80 rounded-xl bg-slate-900 border border-slate-800 shadow-xl p-2 z-50">
                    <div className="px-3 py-2 border-b border-slate-800 flex justify-between items-center">
                      <span className="font-bold text-xs text-slate-300">Notifications</span>
                      <span className="text-[10px] text-slate-400">{unreadNotifications.length} unread</span>
                    </div>
                    <div className="max-h-60 overflow-y-auto py-1 divide-y divide-slate-800/40">
                      {unreadNotifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-400">No new notifications.</div>
                      ) : (
                        unreadNotifications.map((notif) => (
                          <div key={notif.id} className="p-3 text-left hover:bg-slate-850 transition">
                            <div className="flex justify-between items-start">
                              <p className="font-semibold text-xs text-slate-100">{notif.title}</p>
                              <button 
                                onClick={() => markNotificationRead(notif.id)}
                                className="text-[10px] text-indigo-600 hover:underline"
                              >
                                Mark Read
                              </button>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">{notif.message}</p>
                            <span className="text-[9px] text-slate-500 block mt-1">
                              {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:bg-slate-850 transition text-slate-300"
              >
                <div className="w-6 h-6 rounded bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs uppercase">
                  {user.full_name[0]}
                </div>
                <span className="text-xs font-semibold max-w-[100px] truncate">{user.full_name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {profileDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setProfileDropdownOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-48 rounded-lg bg-slate-900 border border-slate-800 shadow-xl p-1 z-50">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded text-left text-xs text-red-600 hover:bg-slate-850 transition font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Inner Page Viewport */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-950 text-slate-300">
          {isAuthorized ? (
            children
          ) : (
            <div className="max-w-md mx-auto my-12 p-8 bg-slate-900 border border-slate-800 rounded-xl text-center space-y-4 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-100">403 Access Denied</h2>
              <p className="text-xs text-slate-400 leading-relaxed font-normal">
                Your account role (<strong>{user.role}</strong>) does not have permission to access the resource at <code>{pathname}</code>.
              </p>
              <button
                onClick={() => router.push('/dashboard')}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 transition"
              >
                Return to Dashboard
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
