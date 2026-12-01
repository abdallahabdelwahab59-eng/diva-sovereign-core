// src/components/TenantSelector.js
import React, { useState, useEffect } from 'react';
import { fetchTenants } from '../utils/api';

export default function TenantSelector({ onSelectTenant }) {
  const [tenants, setTenants] = useState([]);
  const [selectedTenant, setSelectedTenant] = useState('');

  useEffect(() => {
    fetchTenants()
      .then((res) => setTenants(res.data || []))
      .catch((err) => console.error("Error fetching tenants:", err));
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setSelectedTenant(val);
    if (onSelectTenant) onSelectTenant(val);
  };

  return (
    <div className="p-4 bg-gray-900 text-white rounded-lg border border-gray-700">
      <h3 className="text-lg font-semibold mb-2">Tenant Isolation Boundary</h3>
      <select 
        value={selectedTenant} 
        onChange={handleChange}
        className="w-full p-2 bg-gray-800 border border-gray-600 rounded"
      >
        <option value="">-- Select Tenant Context --</option>
        {tenants.map((t) => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
      </select>
    </div>
  );
}
