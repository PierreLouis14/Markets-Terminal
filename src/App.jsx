import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import OptionsPricer from './components/OptionsPricer';
import Macro from './components/Macro';
import { useMarketData } from './hooks/useMarketData';

// ─── Replace with your Alpha Vantage key ──────────────────────────────────────
// Get a free key at https://www.alphavantage.co/support/#api-key
const API_KEY = process.env.REACT_APP_AV_API_KEY || 'YOUR_API_KEY';
// ──────────────────────────────────────────────────────────────────────────────

const TABS = ['Dashboard', 'Options Pricer', 'Macro'];

export default function App() {
  const [activeTab, setActiveTab] = useState(0);
  const { data: marketData, loading, error, lastUpdated } = useMarketData(API_KEY);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-page)',
      display: 'flex',
      justifyContent: 'center',
      padding: '24px 16px',
    }}>
      <div style={{ width: '100%', maxWidth: 900 }}>

        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          borderBottom: '0.5px solid var(--border)',
          marginBottom: 0,
          background: 'var(--bg-primary)',
          borderRadius: '12px 12px 0 0',
          border: '0.5px solid var(--border)',
          borderBottom: 'none',
        }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'monospace', letterSpacing: '0.1em', color: 'var(--text-primary)' }}>
              MARKETS TERMINAL
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
              Dashboard · Black-Scholes Pricer · Macro
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {error && (
              <span style={{ fontSize: 10, color: '#A32D2D', fontFamily: 'monospace' }}>
                ⚠ {error}
              </span>
            )}
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)' }}>
              <span style={{
                width: 6, height: 6, borderRadius: '50%',
                background: loading ? '#BA7517' : '#3B6D11',
                animation: 'pulse 1.8s infinite',
                display: 'inline-block',
              }} />
              {loading ? 'Loading...' : lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : 'Live'}
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          background: 'var(--bg-primary)',
          borderLeft: '0.5px solid var(--border)',
          borderRight: '0.5px solid var(--border)',
          borderBottom: '0.5px solid var(--border)',
        }}>
          {TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              style={{
                padding: '10px 20px',
                fontSize: 12,
                fontWeight: 500,
                cursor: 'pointer',
                color: activeTab === i ? 'var(--text-primary)' : 'var(--text-muted)',
                borderBottom: activeTab === i ? '2px solid var(--text-primary)' : '2px solid transparent',
                background: 'none',
                border: 'none',
                borderBottom: activeTab === i ? '2px solid var(--text-primary)' : '2px solid transparent',
                letterSpacing: '0.04em',
                transition: 'color 0.15s',
                fontFamily: 'monospace',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Panel */}
        <div style={{
          background: 'var(--bg-primary)',
          border: '0.5px solid var(--border)',
          borderTop: 'none',
          borderRadius: '0 0 12px 12px',
          padding: 20,
        }}>
          {activeTab === 0 && <Dashboard marketData={marketData} />}
          {activeTab === 1 && <OptionsPricer />}
          {activeTab === 2 && <Macro />}
        </div>

        <div style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center', marginTop: 12, fontFamily: 'monospace' }}>
          Built with React · Black-Scholes (1973) · Alpha Vantage API
        </div>
      </div>

      <style>{`
        :root {
          --bg-page: #f5f5f4;
          --bg-primary: #ffffff;
          --bg-secondary: #f4f4f3;
          --text-primary: #1a1a1a;
          --text-muted: #888780;
          --border: rgba(0,0,0,0.12);
          --border-medium: rgba(0,0,0,0.25);
        }
        @media (prefers-color-scheme: dark) {
          :root {
            --bg-page: #111110;
            --bg-primary: #1c1c1a;
            --bg-secondary: #242422;
            --text-primary: #e8e8e6;
            --text-muted: #888780;
            --border: rgba(255,255,255,0.10);
            --border-medium: rgba(255,255,255,0.22);
          }
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
        input[type=number] {
          background: var(--bg-secondary);
          border: 0.5px solid var(--border-medium);
          border-radius: 6px;
          padding: 7px 10px;
          color: var(--text-primary);
          outline: none;
        }
        input[type=number]:focus { border-color: var(--text-muted); }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
      `}</style>
    </div>
  );
}
