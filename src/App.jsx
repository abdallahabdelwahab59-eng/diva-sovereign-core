import { divaEngine } from './DivaFactoryEngine';
import React, { useState } from 'react';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [autonomousModules, setAutonomousModules] = useState([
    { id: 1, name: 'Sovereign Edge Monitor', status: 'Active & Verified' }
  ]);

  const triggerSelfExpansion = () => {
    const spec = divaEngine.generateComponentSpec('ui_extension', `AutoNode_${Math.floor(Math.random() * 1000)}`);
    const newModule = {
      id: Date.now(),
      name: spec.moduleName,
      status: spec.status
    };
    setAutonomousModules([...autonomousModules, newModule]);
  };

  const tickets = [
    { id: 101, tenant: 'Sovereign Alpha', status: 'Open', priority: 'High', subject: 'API Latency spike on edge' },
    { id: 102, tenant: 'Global Retail Co', status: 'Resolved', priority: 'Medium', subject: 'D1 Schema migration sync' },
    { id: 103, tenant: 'Smart City Node', status: 'Pending', priority: 'Low', subject: 'Webhook configuration' }
  ];

  const leads = [
    { email: 'client1@diva-core.com', campaign: 'Q4 Enterprise Growth', date: '2026-10-12' },
    { email: 'partner@flexstore.ae', campaign: 'Zid Integration Blitz', date: '2026-10-10' }
  ];

  return (
    <div style={{ backgroundColor: '#090d16', color: '#f3f4f6', minHeight: '100vh', fontFamily: 'sans-serif', padding: '16px', userSelect: 'none', WebkitUserSelect: 'none' }}>
      <div style={{ borderBottom: '1px solid #1f2937', paddingBottom: '12px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ color: '#60a5fa', margin: 0, fontSize: '20px', fontWeight: 'bold' }}>DIVA Core Factory</h1>
          <p style={{ color: '#9ca3af', margin: '4px 0 0 0', fontSize: '12px' }}>Sovereign Multi-Tenant Dashboard</p>
        </div>
        <span style={{ backgroundColor: '#064e3b', color: '#34d399', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #059669' }}>
          D1 Connected
        </span>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', overflowX: 'auto', paddingBottom: '4px' }}>
        <button 
          onClick={() => setActiveTab('overview')} 
          style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', whiteSpace: 'nowrap', backgroundColor: activeTab === 'overview' ? '#2563eb' : '#1f2937', color: 'white' }}>
          📊 Overview
        </button>
        <button 
          onClick={() => setActiveTab('security')} 
          style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', whiteSpace: 'nowrap', backgroundColor: activeTab === 'security' ? '#2563eb' : '#1f2937', color: 'white' }}>
          🛡️ Radar & Security
        </button>
        <button 
          onClick={() => setActiveTab('database')} 
          style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', whiteSpace: 'nowrap', backgroundColor: activeTab === 'database' ? '#2563eb' : '#1f2937', color: 'white' }}>
          🗄️ D1 Operations
        </button>
      </div>
      <div style={{ backgroundColor: '#111827', padding: '16px', borderRadius: '10px', border: '1px solid #1f2937', marginTop: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h3 style={{ margin: 0, color: '#34d399', fontSize: '15px' }}>🧬 Autonomous Factory Modules</h3>
          <button 
            onClick={triggerSelfExpansion}
            style={{ backgroundColor: '#059669', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}>
            + Build New Module
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {autonomousModules.map(m => (
            <div key={m.id} style={{ backgroundColor: '#030712', padding: '10px', borderRadius: '6px', border: '1px solid #1f2937', fontSize: '12px', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#60a5fa', fontWeight: 'bold' }}>{m.name}</span>
              <span style={{ color: '#4ade80' }}>{m.status}</span>
            </div>
          ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ backgroundColor: '#111827', padding: '15px', borderRadius: '10px', border: '1px solid #1f2937' }}>
              <h3 style={{ margin: 0, color: '#9ca3af', fontSize: '12px' }}>Active Tenants</h3>
              <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#38bdf8', margin: '8px 0 0 0' }}>14 Contexts</p>
            </div>
            <div style={{ backgroundColor: '#111827', padding: '15px', borderRadius: '10px', border: '1px solid #1f2937' }}>
              <h3 style={{ margin: 0, color: '#9ca3af', fontSize: '12px' }}>API Latency</h3>
              <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#4ade80', margin: '8px 0 0 0' }}>12ms Edge</p>
            </div>
          </div>

          <div style={{ backgroundColor: '#111827', padding: '16px', borderRadius: '10px', border: '1px solid #1f2937' }}>
            <h3 style={{ margin: '0 0 12px 0', color: '#f3f4f6', fontSize: '15px' }}>Support Tickets Queue</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {tickets.map(t => (
                <div key={t.id} style={{ backgroundColor: '#030712', padding: '10px', borderRadius: '6px', border: '1px solid #1f2937', fontSize: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ color: '#60a5fa', fontWeight: 'bold' }}>#{t.id} - {t.tenant}</span>
                    <span style={{ color: t.status === 'Open' ? '#f87171' : '#4ade80' }}>{t.status}</span>
                  </div>
                  <div style={{ color: '#9ca3af' }}>{t.subject}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'security' && (
        <div style={{ backgroundColor: '#111827', padding: '16px', borderRadius: '10px', border: '1px solid #1f2937', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ margin: 0, color: '#f87171', fontSize: '16px' }}>Security & Radar Firewall</h3>
          <p style={{ color: '#9ca3af', fontSize: '13px', margin: 0 }}>Threat detection, SSL/TLS edge inspection, and auto self-healing status.</p>
          <div style={{ backgroundColor: '#030712', padding: '12px', borderRadius: '8px', fontFamily: 'monospace', fontSize: '11px', color: '#d1d5db' }}>
            [RADAR] WAF Mode: Strict Protection<br/>
            [SSL] Domain: diva-core.com (Active)<br/>
            [AUDIT] Zero security vulnerabilities reported.
          </div>
        </div>
      )}

      {activeTab === 'database' && (
        <div style={{ backgroundColor: '#111827', padding: '16px', borderRadius: '10px', border: '1px solid #1f2937', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ margin: 0, color: '#4ade80', fontSize: '16px' }}>Cloudflare D1 Operations</h3>
          <p style={{ color: '#9ca3af', fontSize: '13px', margin: 0 }}>Select a table to inspect schema and live records:</p>
          
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <button style={{ backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>
              📊 tickets
            </button>
            <button style={{ backgroundColor: '#1f2937', color: '#d1d5db', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>
              💬 messages
            </button>
            <button style={{ backgroundColor: '#1f2937', color: '#d1d5db', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>
              🚀 leads
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
            {leads.map((l, index) => (
              <div key={index} style={{ backgroundColor: '#030712', padding: '10px', borderRadius: '6px', border: '1px solid #1f2937', fontSize: '12px' }}>
                <div style={{ color: '#38bdf8', fontWeight: 'bold' }}>{l.email}</div>
                <div style={{ color: '#9ca3af', marginTop: '2px' }}>Campaign: {l.campaign} ({l.date})</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
