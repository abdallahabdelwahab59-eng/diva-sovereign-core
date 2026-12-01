import React from 'react';
import TenantSelector from './TenantSelector';
import DatabaseOperations from './DatabaseOperations';
import SecurityAudit from './SecurityAudit';

export default function Dashboard() {
  return (
    <div className="flex flex-col h-screen bg-gray-950 text-white">
      <nav className="bg-gray-900 p-4 border-b border-gray-800 flex justify-between items-center shadow-lg">
        <div>
          <h1 className="text-xl font-bold text-blue-400">DIVA Core Factory Dashboard</h1>
          <p className="text-xs text-gray-400">Sovereign Multi-Tenant Management Interface</p>
        </div>
        <span className="text-xs px-3 py-1 bg-green-900 text-green-200 rounded-full font-semibold border border-green-700">Status: Active</span>
      </nav>
      
      <div className="p-6 flex-1 overflow-y-auto space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-900 p-4 rounded-xl border border-gray-800 shadow">
            <TenantSelector />
          </div>
          <div className="bg-gray-900 p-4 rounded-xl border border-gray-800 shadow">
            <SecurityAudit />
          </div>
        </div>
        
        <div className="bg-gray-900 p-4 rounded-xl border border-gray-800 shadow">
          <DatabaseOperations />
        </div>
      </div>
    </div>
  );
}
