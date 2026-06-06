'use client';

import React, { useState } from 'react';
import { useStore } from '@/hooks/useStore';
import { 
  Terminal, 
  Search, 
  User, 
  AlertCircle 
} from 'lucide-react';

export default function AuditLogs() {
  const { activityLogs, user } = useStore();
  const [searchTerm, setSearchTerm] = useState('');

  // If user is not admin, reject access
  if (!user || user.role !== 'admin') {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-center space-y-3">
        <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
        <h2 className="text-lg font-bold text-red-700">Access Restricted</h2>
        <p className="text-slate-600 text-xs max-w-md mx-auto">
          Audit Logs are restricted to administrators. Please sign in with an Admin account.
        </p>
      </div>
    );
  }

  // Filter logs based on search term
  const filteredLogs = activityLogs.filter(log => {
    return (
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.module.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.user_name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100 font-mono flex items-center gap-2">
          <Terminal className="w-6 h-6 text-indigo-400" />
          System Audit Logs
        </h1>
        <p className="text-slate-400 text-sm">Read immutable chronological logs of all database mutations and ERP actions.</p>
      </div>

      {/* Filter search bar */}
      <div className="flex relative bg-slate-905 p-1 rounded-xl">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Filter logs by action description, module, user name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-200"
        />
      </div>

      {/* Audit table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Log ID</th>
                <th className="py-2.5 px-3">User</th>
                <th className="py-2.5 px-3">Action logged</th>
                <th className="py-2.5 px-3">Module</th>
                <th className="py-2.5 px-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-950/20">
                  <td className="py-3 px-3 font-mono text-[10px] text-slate-500">#{log.id.slice(0, 8)}</td>
                  <td className="py-3 px-3 font-semibold flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-500" />
                    {log.user_name || 'System'}
                  </td>
                  <td className="py-3 px-3 max-w-xs truncate">{log.action}</td>
                  <td className="py-3 px-3">
                    <span className="px-1.5 py-0.2 rounded border border-slate-800 bg-slate-950 text-[9px] text-slate-400 uppercase font-medium">
                      {log.module}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-500">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">No matching audit logs found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
