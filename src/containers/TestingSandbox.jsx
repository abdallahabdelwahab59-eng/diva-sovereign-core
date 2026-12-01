// src/containers/TestingSandbox.js
import React, { useState } from 'react';
import { executeTestPrompt } from '../utils/api';
import { formatArchitecturePayload } from '../utils/jsonFormatter';

export default function TestingSandbox() {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleTest = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const res = await executeTestPrompt(prompt);
      setResponse(res.data);
    } catch (err) {
      setResponse({ error: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 bg-gray-900 text-white rounded-lg border border-gray-700 mt-4">
      <h3 className="text-lg font-semibold mb-2">DIVA Testing Sandbox</h3>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Enter architectural test prompt..."
        className="w-full p-2 bg-gray-800 border border-gray-600 rounded mb-2 h-24"
      />
      <button
        onClick={handleTest}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-semibold disabled:opacity-50"
      >
        {loading ? 'Executing...' : 'Execute Prompt'}
      </button>
      {response && (
        <pre className="mt-4 p-3 bg-black rounded border border-gray-800 overflow-x-auto text-xs text-green-400">
          {formatArchitecturePayload(response)}
        </pre>
      )}
    </div>
  );
}
