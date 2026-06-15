import React, { useState, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, ReferenceLine, Legend,
} from 'recharts';
import { blackScholes, buildPayoffData } from '../utils/blackScholes';

const GREEKS = [
  { key: 'delta', label: 'Δ Delta',  desc: 'Spot sensitivity',              fmt: v => v.toFixed(4) },
  { key: 'gamma', label: 'Γ Gamma',  desc: 'Delta convexity',               fmt: v => v.toFixed(4) },
  { key: 'vega',  label: 'ν Vega',   desc: 'Vol sensitivity (per 1% move)', fmt: v => v.toFixed(4) },
  { key: 'theta', label: 'Θ Theta',  desc: 'Time decay (per day)',           fmt: v => v.toFixed(4) },
  { key: 'rho',   label: 'ρ Rho',    desc: 'Rate sensitivity (per 1%)',      fmt: v => v.toFixed(4) },
];

function InputField({ label, id, value, onChange, step, min }) {
  return (
    <div style={{ flex: 1, minWidth: 100 }}>
      <label htmlFor={id} style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 4, letterSpacing: '0.05em', fontFamily: 'monospace' }}>
        {label}
      </label>
      <input
        id={id}
        type="number"
        value={value}
        step={step}
        min={min}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{ width: '100%', fontFamily: 'monospace', fontSize: 13 }}
      />
    </div>
  );
}

function GreekCard({ label, value, desc }) {
  return (
    <div style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: 12 }}>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2, fontFamily: 'monospace' }}>{label}</div>
      <div style={{ fontSize: 19, fontWeight: 600, fontFamily: 'monospace', color: 'var(--text-primary)' }}>{value}</div>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>{desc}</div>
    </div>
  );
}

export default function OptionsPricer() {
  const [type, setType]   = useState('call');
  const [S, setS]         = useState(100);
  const [K, setK]         = useState(100);
  const [T, setT]         = useState(0.5);
  const [sigma, setSigma] = useState(20);
  const [r, setR]         = useState(3.5);

  const result = useMemo(() =>
    blackScholes(S, K, T, r / 100, sigma / 100, type),
    [S, K, T, sigma, r, type]
  );

  const payoffData = useMemo(() =>
    buildPayoffData(K, result.price, type),
    [K, result.price, type]
  );

  const moneyness = S / K;
  const moneynessLabel = moneyness > 1.005
    ? 'In the money'
    : moneyness < 0.995
    ? 'Out of the money'
    : 'At the money';

  return (
    <div>
      {/* Call / Put toggle */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {['call', 'put'].map(t => (
          <button
            key={t}
            onClick={() => setType(t)}
            style={{
              padding: '6px 22px',
              fontSize: 12,
              borderRadius: 8,
              cursor: 'pointer',
              fontFamily: 'monospace',
              fontWeight: 600,
              background: type === t ? 'var(--text-primary)' : 'transparent',
              color: type === t ? 'var(--bg-primary)' : 'var(--text-muted)',
              border: `0.5px solid ${type === t ? 'var(--text-primary)' : 'var(--border-medium)'}`,
              transition: 'all 0.15s',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
        <InputField label="Spot price (S)"        id="s"     value={S}     onChange={setS}     step={1}    min={0.01} />
        <InputField label="Strike (K)"            id="k"     value={K}     onChange={setK}     step={1}    min={0.01} />
        <InputField label="Maturity T (years)"    id="t"     value={T}     onChange={setT}     step={0.05} min={0.01} />
        <InputField label="Implied vol σ (%)"     id="sigma" value={sigma} onChange={setSigma} step={1}    min={0.1}  />
        <InputField label="Risk-free rate r (%)"  id="r"     value={r}     onChange={setR}     step={0.1}  min={0}    />
      </div>

      {/* Price output */}
      <div style={{
        background: 'var(--bg-secondary)',
        borderRadius: 8,
        padding: '14px 18px',
        marginBottom: 16,
        display: 'flex',
        alignItems: 'baseline',
        gap: 16,
      }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace', letterSpacing: '0.06em', marginBottom: 4 }}>
            THEORETICAL PRICE ({type.toUpperCase()})
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'monospace', color: 'var(--text-primary)' }}>
            {result.price.toFixed(4)}
          </div>
        </div>
        <div style={{ borderLeft: '0.5px solid var(--border)', paddingLeft: 16 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace', letterSpacing: '0.06em', marginBottom: 4 }}>
            MONEYNESS
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'monospace', color: moneyness >= 1 ? '#3B6D11' : '#A32D2D' }}>
            {moneyness.toFixed(3)} — {moneynessLabel}
          </div>
        </div>
        <div style={{ borderLeft: '0.5px solid var(--border)', paddingLeft: 16 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace', letterSpacing: '0.06em', marginBottom: 4 }}>d1 / d2</div>
          <div style={{ fontSize: 13, fontFamily: 'monospace', color: 'var(--text-primary)' }}>
            {result.d1.toFixed(4)} / {result.d2.toFixed(4)}
          </div>
        </div>
      </div>

      {/* Greeks */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0,1fr))', gap: 10, marginBottom: 20 }}>
        {GREEKS.map(g => (
          <GreekCard key={g.key} label={g.label} value={g.fmt(result[g.key])} desc={g.desc} />
        ))}
      </div>

      {/* Payoff chart */}
      <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10, paddingBottom: 6, borderBottom: '0.5px solid var(--border)' }}>
        Payoff profile at expiry
      </div>

      <div style={{ display: 'flex', gap: 16, fontSize: 11, fontFamily: 'monospace', marginBottom: 8 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 20, height: 2, background: '#185FA5', display: 'inline-block', borderTop: '2px dashed #185FA5' }}></span>
          <span style={{ color: 'var(--text-muted)' }}>Gross payoff</span>
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 20, height: 2, background: '#3B6D11', display: 'inline-block' }}></span>
          <span style={{ color: 'var(--text-muted)' }}>P&amp;L net of premium</span>
        </span>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={payoffData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.1)" />
          <XAxis dataKey="spot" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickFormatter={v => v.toFixed(0)} interval={19} label={{ value: 'Spot at expiry', position: 'insideBottom', offset: -2, fontSize: 10, fill: 'var(--text-muted)' }} />
          <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickFormatter={v => v.toFixed(1)} />
          <Tooltip
            contentStyle={{ background: 'var(--bg-primary)', border: '0.5px solid var(--border)', borderRadius: 8, fontSize: 11, fontFamily: 'monospace' }}
            formatter={(v, n) => [v.toFixed(4), n]}
            labelFormatter={l => `Spot: ${parseFloat(l).toFixed(2)}`}
          />
          <ReferenceLine y={0} stroke="rgba(128,128,128,0.4)" strokeWidth={1} />
          <ReferenceLine x={K} stroke="rgba(128,128,128,0.3)" strokeDasharray="4 4" strokeWidth={1} label={{ value: 'K', position: 'top', fontSize: 10, fill: 'var(--text-muted)' }} />
          <Line type="monotone" dataKey="payoff" stroke="#185FA5" dot={false} strokeWidth={1.5} strokeDasharray="5 3" name="Gross payoff" legendType="none" />
          <Line type="monotone" dataKey="pnl"    stroke="#3B6D11" dot={false} strokeWidth={2}   name="P&L net premium" legendType="none" />
        </LineChart>
      </ResponsiveContainer>

      <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10 }}>
        Black-Scholes (1973) — European options, no dividends. Greeks are first-order sensitivities.
      </p>
    </div>
  );
}
