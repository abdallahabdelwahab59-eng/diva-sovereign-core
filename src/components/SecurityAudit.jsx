// src/components/SecurityAudit.js
import React, { useState, useEffect } from 'react';
import { fetchSecurityAudit } from '../utils/api';

export default function SecurityAudit() {
  const [auditResults, setAuditResults] = useState([]);

  useEffect(() => {
    fetchSecurityAudit()
      .then((res) => setAuditResults(res.data || []))
      .catch((err) => console.error("Error fetching security audit results:", err));
  }, []);

  return (
    <div className="p-4 bg-gray-900 text-white rounded-lg border border-gray-700 mt-4">
      <h3 className="text-lg font-semibold mb-2">Security Audit & Threat Detection</h3>
      <ul className="space-y-2">
        {auditResults.map((audit) => (
          <li key={audit.id} className="p-2 bg-gray-800 rounded border border-gray-700 flex justify-between items-center">
            <span>{audit.description}</span>
            <span className={`text-sm px-2 py-1 rounded ${audit.result ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'}`}>
              {audit.result ? 'Passed' : 'Failed'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
