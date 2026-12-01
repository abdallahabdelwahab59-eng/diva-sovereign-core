// src/components/DatabaseOperations.js
import React, { useState, useEffect } from 'react';
import { fetchDbOperations } from '../utils/api';

export default function DatabaseOperations() {
  const [operations, setOperations] = useState([]);

  useEffect(() => {
    fetchDbOperations()
      .then((res) => setOperations(res.data || []))
      .catch((err) => console.error("Error fetching DB operations:", err));
  }, []);

  return (
    <div className="p-4 bg-gray-900 text-white rounded-lg border border-gray-700 mt-4">
      <h3 className="text-lg font-semibold mb-2">D1 Database Operations</h3>
      <ul className="space-y-2">
        {operations.map((op) => (
          <li key={op.id} className="p-2 bg-gray-800 rounded border border-gray-700 flex justify-between items-center">
            <span>{op.name}</span>
            <span className="text-sm px-2 py-1 rounded bg-purple-900 text-purple-200">Logged</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
