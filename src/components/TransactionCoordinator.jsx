// src/components/TransactionCoordinator.js
import React, { useState, useEffect } from 'react';
import { fetchTransactions } from '../utils/api';

export default function TransactionCoordinator() {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    fetchTransactions()
      .then((res) => setTransactions(res.data || []))
      .catch((err) => console.error("Error fetching transactions:", err));
  }, []);

  return (
    <div className="p-4 bg-gray-900 text-white rounded-lg border border-gray-700 mt-4">
      <h3 className="text-lg font-semibold mb-2">Distributed Transactions (FTTTC)</h3>
      <ul className="space-y-2">
        {transactions.map((tx) => (
          <li key={tx.id} className="p-2 bg-gray-800 rounded border border-gray-700 flex justify-between items-center">
            <span>{tx.name}</span>
            <span className="text-sm px-2 py-1 rounded bg-blue-900 text-blue-200">{tx.status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
