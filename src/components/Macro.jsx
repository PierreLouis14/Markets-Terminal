import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, ReferenceLine,
} from 'recharts';

const YIELD_CURVE = [
  { maturity: '3M', bund: 2.55, oat: 2.95 },
  { maturity: '6M', bund: 2.48, oat: 2.88 },
  { maturity: '1Y', bund: 2.35, oat: 2.76 },
  { maturity: '2Y', bund: 2.20, oat: 2.62 },
  { maturity: '5Y', bund: 2.25, oat: 2.89 },
  { maturity: '10Y',bund: 2.58, oat: 3.21 },
  { maturity: '30Y',bund: 2.72, oat: 3.48 },
];

const INDICATORS = [
  { name: 'Eurozone Inflation (HICP)', value: '2.2%', prev: '2.4%', up: false },
  { name: 'Euribor 3M',               value: '2.61%',prev: '2.74%',up: false },
  { name: 'Euribor 6M',               value: '2.52%',prev: '2.63%',up: false },
  { name: 'US Inflation (CPI)',        value: '2.3%', prev: '2.4%', up: false },
  { name: 'PMI Composite Eurozone',    value: '50.4', prev: '49.7', up: true  },
  { name: 'BTP-Bund Spread 10Y',       value: '107bp',prev: '112bp',up: false },
  { name: 'Gold XAU/USD',             value: '$3,320',prev: '$3,280',up: true },
  { name: 'EUR/USD',                   value: '1.0842',prev:'1.0855',up: false},
];

function RateCard({ title, rate, move, color, pct }) {
  return (
    <div style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: '14px 16px' }}>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'monospace', color }}>{rate}</div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{move}</div>
      <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, marginTop: 8 }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 2 }} />
      </div>
    </div>
  );
}

export default function Macro() {
  return (
    <div>
      {/* Central bank rates */}
      <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10, paddingBottom: 6, borderBottom: '0.5px solid var(--border)' }}>
        Central Bank Policy Rates
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
        <RateCard
          title="ECB — Deposit Facility Rate"
          rate="2.50%"
          move="Last move: −25bp (June 2025)"
          color="#3B6D11"
          pct={50}
        />
        <RateCard
          title="Fed Funds Rate"
          rate="4.25 – 4.50%"
          move="Last move: −25bp (Dec 2024)"
          color="#185FA5"
          pct={85}
        />
      </div>

      {/* Yield curve */}
      <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10, paddingBottom: 6, borderBottom: '0.5px solid var(--border)' }}>
        EUR Yield Curve — Bund vs OAT
      </div>

      <div style={{ display: 'flex', gap: 16, fontSize: 11, fontFamily: 'monospace', marginBottom: 8 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 16, height: 2, background: '#185FA5', display: 'inline-block' }}></span>
          <span style={{ color: 'var(--text-muted)' }}>Bund (DE)</span>
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 16, height: 2, background: '#3B6D11', display: 'inline-block' }}></span>
          <span style={{ color: 'var(--text-muted)' }}>OAT (FR)</span>
        </span>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={YIELD_CURVE} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.1)" />
          <XAxis dataKey="maturity" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
          <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickFormatter={v => v.toFixed(2) + '%'} domain={[2.0, 3.7]} width={45} />
          <Tooltip
            contentStyle={{ background: 'var(--bg-primary)', border: '0.5px solid var(--border)', borderRadius: 8, fontSize: 11, fontFamily: 'monospace' }}
            formatter={(v, n) => [v.toFixed(2) + '%', n]}
          />
          <ReferenceLine y={0} stroke="rgba(128,128,128,0.3)" />
          <Line type="monotone" dataKey="bund" stroke="#185FA5" dot={{ r: 3, fill: '#185FA5' }} strokeWidth={2} name="Bund" />
          <Line type="monotone" dataKey="oat"  stroke="#3B6D11" dot={{ r: 3, fill: '#3B6D11' }} strokeWidth={2} name="OAT" />
        </LineChart>
      </ResponsiveContainer>

      <div style={{ height: '0.5px', background: 'var(--border)', margin: '20px 0' }} />

      {/* Key indicators table */}
      <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10, paddingBottom: 6, borderBottom: '0.5px solid var(--border)' }}>
        Key Macro Indicators
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, fontFamily: 'monospace' }}>
        <thead>
          <tr>
            {['Indicator', 'Value', 'Previous', 'Trend'].map(h => (
              <th key={h} style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500, textAlign: h === 'Indicator' ? 'left' : 'right', paddingBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {INDICATORS.map(row => (
            <tr key={row.name} style={{ borderTop: '0.5px solid var(--border)' }}>
              <td style={{ padding: '8px 0', fontWeight: 500, color: 'var(--text-primary)' }}>{row.name}</td>
              <td style={{ textAlign: 'right', color: 'var(--text-primary)' }}>{row.value}</td>
              <td style={{ textAlign: 'right', color: 'var(--text-muted)' }}>{row.prev}</td>
              <td style={{ textAlign: 'right', color: row.up ? '#3B6D11' : '#A32D2D' }}>{row.up ? '▲' : '▼'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 12 }}>
        Indicative data — June 2026. Rates sourced from ECB/Fed official communications.
      </p>
    </div>
  );
}
