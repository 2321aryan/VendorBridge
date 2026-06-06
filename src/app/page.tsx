'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/lib/supabase';
import { Mail, Lock, User, Layout, ArrowRight } from 'lucide-react';

export default function EntryGateway() {
  const router = useRouter();
  const { fetchData, setUser } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'admin' | 'officer' | 'manager' | 'vendor'>('officer');
  const [isSignUp, setIsSignUp] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoggingIn(true);

    try {
      if (!email || !password) {
        setErrorMsg('Please enter both email and password.');
        setIsLoggingIn(false);
        return;
      }

      if (isSignUp) {
        if (!fullName.trim()) {
          setErrorMsg('Please enter your full name.');
          setIsLoggingIn(false);
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              role: role
            }
          }
        });

        if (error) throw error;

        if (data.user) {
          setSuccessMsg('Registration successful! Redirection configured...');
          
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          setUser(profile || {
            id: data.user.id,
            full_name: fullName,
            email: email,
            role: role
          });

          setTimeout(() => {
            router.push('/dashboard');
          }, 1000);
        }
      } else {
        // Sign In
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        if (data.user) {
          setSuccessMsg('Sign in approved. Loading workspace...');
          
          const { data: profile, error: profErr } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profErr || !profile) {
            let resolvedRole: 'admin' | 'officer' | 'manager' | 'vendor' = 'officer';
            if (email.includes('admin')) resolvedRole = 'admin';
            else if (email.includes('manager')) resolvedRole = 'manager';
            else if (email.includes('vendor')) resolvedRole = 'vendor';

            const fallbackProfile = {
              id: data.user.id,
              full_name: data.user.user_metadata?.full_name || email.split('@')[0],
              email: email,
              role: resolvedRole
            };
            setUser(fallbackProfile);
          } else {
            setUser(profile);
          }

          await fetchData();

          setTimeout(() => {
            router.push('/dashboard');
          }, 1000);
        }
      }
    } catch (err: unknown) {
      // If a seed account has not been created yet in the live Supabase project, auto-register it
      const isSeedEmail = ['admin@vendorbridge.com', 'officer@vendorbridge.com', 'manager@vendorbridge.com', 'vendor@vendorbridge.com'].includes(email.toLowerCase());
      const expectedPassword = email.toLowerCase().includes('admin') ? 'Admin@123' :
                               email.toLowerCase().includes('officer') ? 'Officer@123' :
                               email.toLowerCase().includes('manager') ? 'Manager@123' : 'Vendor@123';

      if (isSeedEmail && password === expectedPassword) {
        try {
          let resolvedRole: 'admin' | 'officer' | 'manager' | 'vendor' = 'officer';
          let resolvedName = 'Procurement Officer';
          if (email.toLowerCase().includes('admin')) {
            resolvedRole = 'admin';
            resolvedName = 'System Administrator';
          } else if (email.toLowerCase().includes('manager')) {
            resolvedRole = 'manager';
            resolvedName = 'Requisition Manager';
          } else if (email.toLowerCase().includes('vendor')) {
            resolvedRole = 'vendor';
            resolvedName = 'Vendor Partner';
          }

          setSuccessMsg('Initializing default workspace account...');
          const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                full_name: resolvedName,
                role: resolvedRole
              }
            }
          });

          if (signUpErr) throw signUpErr;

          if (signUpData.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', signUpData.user.id)
              .single();

            setUser(profile || {
              id: signUpData.user.id,
              full_name: resolvedName,
              email: email,
              role: resolvedRole
            });

            await fetchData();

            setTimeout(() => {
              router.push('/dashboard');
            }, 1000);
            return;
          }
        } catch (autoRegErr: unknown) {
          const errMsg = autoRegErr instanceof Error ? autoRegErr.message : 'Auto-initialization failed.';
          setErrorMsg(errMsg);
          return;
        }
      }

      const message = err instanceof Error ? err.message : 'An error occurred during authentication.';
      setErrorMsg(message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-200 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 bg-slate-900 rounded-2xl shadow-premium overflow-hidden border border-slate-800">
        
        {/* Left Side: Product Branding & Guided Help */}
        <div className="md:col-span-5 bg-slate-50 p-8 text-slate-900 flex flex-col justify-between border-r border-slate-800">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-2 rounded-lg text-white">
                <Layout className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">VendorBridge</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-2xl font-bold leading-tight text-slate-900">Secure ERP Gateway</h1>
              <p className="text-xs text-slate-700 leading-relaxed font-normal">
                Welcome to your enterprise procurement and supplier portal. This app manages live bidding, RFQs, workflows, purchase contracts, and invoice settlement.
              </p>
            </div>
          </div>

          <div className="mt-8 space-y-4 text-xs">
            <div className="border-t border-slate-800 pt-4">
              <h4 className="font-semibold text-slate-700 uppercase tracking-wider mb-2">Role Access Control</h4>
              <ul className="space-y-2 text-slate-600">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  <span><strong>Admins</strong>: Global settings & activity logs.</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span><strong>Officers</strong>: RFQs, bidding & billing sheets.</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span><strong>Managers</strong>: Contract approvals & PO signing.</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  <span><strong>Vendors</strong>: Quotation submits & invoice tracking.</span>
                </li>
              </ul>
            </div>

            <div className="text-[10px] text-slate-650">
              VendorBridge v2.0 • Secured by Supabase Auth
            </div>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="md:col-span-7 p-8 flex flex-col justify-center bg-slate-900">
          <div className="max-w-sm w-full mx-auto space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-slate-100">
                {isSignUp ? 'Create Workspace Account' : 'Sign In to Workspace'}
              </h2>
              <p className="text-xs text-slate-400 font-normal">
                {isSignUp ? 'Enter your details to register as a new member.' : 'Enter your credentials to access your dashboard.'}
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {isSignUp && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full pl-9 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-600 focus:bg-slate-900 text-slate-100 transition"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Desired System Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as 'admin' | 'officer' | 'manager' | 'vendor')}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-600 focus:bg-slate-900 text-slate-100 transition"
                    >
                      <option value="admin">Administrator</option>
                      <option value="officer">Procurement Officer</option>
                      <option value="manager">Manager</option>
                      <option value="vendor">Vendor Partner</option>
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. officer@vendorbridge.com"
                    className="w-full pl-9 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-600 focus:bg-slate-900 text-slate-100 transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-600 focus:bg-slate-900 text-slate-100 transition"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold py-2.5 rounded-lg transition shadow-sm"
              >
                {isLoggingIn ? 'Authenticating...' : isSignUp ? 'Register Account' : 'Sign In'}
                {!isLoggingIn && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="text-center text-xs text-slate-400 font-normal">
              <span>{isSignUp ? 'Already have a login? ' : 'First time using VendorBridge? '}</span>
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className="text-indigo-400 hover:underline font-semibold"
              >
                {isSignUp ? 'Sign In Here' : 'Create an Account'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
