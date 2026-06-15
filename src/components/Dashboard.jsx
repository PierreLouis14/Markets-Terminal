import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { useIntradayData } from '../hooks/useMarketData';

const FIXED_INCOME = [
  { name: 'OAT 10Y (France)',     price: '3.21%', change: '+4bp',   up: true  },
  { name: 'Bund 10Y (Germany)',   price: '2.58%', change: '+3bp',   up: true  },
  { name: 'BTP 10Y (Italy)',      price: '3.65%', change: '+5bp',   up: true  },
  { name: 'Brent Crude (USD/b)',  price: '73.80', change: '−0.64%', up: false },
  { name: 'Gold XAU/USD',         price: '3,320', change: '+1.22%', up: true  },
  { name: 'EUR/USD',              price: '1.0842',change: '−0.12%', up: false },
];

function MetricCard({ label, value, change, up }) {
  return (
    <div style={{
      background: 'var(--bg-secondary)',
      borderRadius: 8,
      padding: '12px 14px',
    }}>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace', letterSpacing: '0.06em', marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 22, fontWeight: 600, fontFamily: 'monospace', color: 'var(--text-primary)' }}>
        {value}
      </div>
      <div style={{ fontSize: 11, fontFamily: 'monospace', color: up ? '#3B6D11' : '#A32D2D', marginTop: 3 }}>
        {up ? '▲' : '▼'} {change}
      </div>
    </div>
  );
}

export default function Dashboard({ marketData }) {
  const intraday = useIntradayData(marketData?.CAC40?.price || 8241);
  const isUp = intraday.length > 1 && intraday[intraday.length - 1].price >= intraday[0].price;
  const lineColor = isUp ? '#3B6D11' : '#A32D2D';

  const cac  = marketData?.CAC40;
  const sp   = marketData?.SP500;
  const eur  = marketData?.EURUSD;
  const vix  = marketData?.VIX;

  return (
    <div>
      {/* Key metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 10, marginBottom: 20 }}>
        <MetricCard label="CAC 40"  value={cac ? Math.round(cac.price).toLocaleString('fr-FR') : '—'} change={cac ? `${Math.abs(cac.change).toFixed(2)}%` : '—'} up={cac?.change >= 0} />
        <MetricCard label="S&P 500" value={sp  ? Math.round(sp.price).toLocaleString('en-US')  : '—'} change={sp  ? `${Math.abs(sp.change).toFixed(2)}%`  : '—'} up={sp?.change  >= 0} />
        <MetricCard label="EUR/USD" value={eur ? eur.price.toFixed(4)  : '—'} change={eur ? `${Math.abs(eur.change).toFixed(2)}%` : '—'} up={eur?.change >= 0} />
        <MetricCard label="VIX"     value={vix ? vix.price.toFixed(1)  : '—'} change={vix ? `${Math.abs(vix.change).toFixed(1)}`  : '—'} up={vix?.change >= 0} />
      </div>

      {/* Fixed income table */}
      <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10, paddingBottom: 6, borderBottom: '0.5px solid var(--border)' }}>
        Fixed Income &amp; Commodities
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, fontFamily: 'monospace', marginBottom: 20 }}>
        <thead>
          <tr>
            {['Asset', 'Price', 'Change'].map(h => (
              <th key={h} style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500, letterSpacing: '0.06em', textAlign: h === 'Asset' ? 'left' : 'right', paddingBottom: 8, textTransform: 'uppercase' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FIXED_INCOME.map(row => (
            <tr key={row.name} style={{ borderTop: '0.5px solid var(--border)' }}>
              <td style={{ padding: '8px 0', color: 'var(--text-primary)', fontWeight: 500 }}>{row.name}</td>
              <td style={{ textAlign: 'right', color: 'var(--text-primary)' }}>{row.price}</td>
              <td style={{ textAlign: 'right', color: row.up ? '#3B6D11' : '#A32D2D' }}>{row.up ? '▲' : '▼'} {row.change}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Intraday chart */}
      <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10, paddingBottom: 6, borderBottom: '0.5px solid var(--border)' }}>
        CAC 40 — Intraday (simulated)
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={intraday} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.1)" />
          <XAxis dataKey="time" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} interval={12} />
          <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} domain={['auto','auto']} tickFormatter={v => v.toLocaleString('fr-FR')} width={55} />
          <Tooltip
            contentStyle={{ background: 'var(--bg-primary)', border: '0.5px solid var(--border)', borderRadius: 8, fontSize: 12, fontFamily: 'monospace' }}
            formatter={v => [v.toLocaleString('fr-FR'), 'CAC 40']}
          />
          <Line type="monotone" dataKey="price" stroke={lineColor} dot={false} strokeWidth={1.5} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
