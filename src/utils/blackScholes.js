/**
 * Black-Scholes Option Pricing Model (1973)
 * Supports European call and put options (no dividends).
 */

/**
 * Cumulative standard normal distribution (Abramowitz & Stegun approximation)
 */
export function normCDF(x) {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989422820 * Math.exp(-x * x / 2);
  const p = d * t * (
    0.3193815 + t * (
      -0.3565638 + t * (
        1.7814779 + t * (
          -1.8212560 + t * 1.3302744
        )
      )
    )
  );
  return x >= 0 ? 1 - p : p;
}

/**
 * Standard normal PDF
 */
export function normPDF(x) {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

/**
 * Compute Black-Scholes price and Greeks for a European option.
 *
 * @param {number} S     - Current spot price
 * @param {number} K     - Strike price
 * @param {number} T     - Time to maturity (in years)
 * @param {number} r     - Risk-free rate (decimal, e.g. 0.035)
 * @param {number} sigma - Implied volatility (decimal, e.g. 0.20)
 * @param {'call'|'put'} type
 * @returns {{ price, delta, gamma, vega, theta, rho, d1, d2 }}
 */
export function blackScholes(S, K, T, r, sigma, type = 'call') {
  if (T <= 0) {
    const price = type === 'call' ? Math.max(S - K, 0) : Math.max(K - S, 0);
    return { price, delta: 0, gamma: 0, vega: 0, theta: 0, rho: 0, d1: 0, d2: 0 };
  }

  const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
  const d2 = d1 - sigma * Math.sqrt(T);

  const Nd1 = normCDF(d1);
  const Nd2 = normCDF(d2);
  const nd1 = normPDF(d1);

  // Gamma and Vega are identical for call and put
  const gamma = nd1 / (S * sigma * Math.sqrt(T));
  // Vega per 1% move in vol
  const vega = S * nd1 * Math.sqrt(T) / 100;

  let price, delta, theta, rho;

  if (type === 'call') {
    price = S * Nd1 - K * Math.exp(-r * T) * Nd2;
    delta = Nd1;
    theta = (-S * nd1 * sigma / (2 * Math.sqrt(T)) - r * K * Math.exp(-r * T) * Nd2) / 365;
    rho   = K * T * Math.exp(-r * T) * Nd2 / 100;
  } else {
    price = K * Math.exp(-r * T) * (1 - Nd2) - S * (1 - Nd1);
    delta = Nd1 - 1;
    theta = (-S * nd1 * sigma / (2 * Math.sqrt(T)) + r * K * Math.exp(-r * T) * (1 - Nd2)) / 365;
    rho   = -K * T * Math.exp(-r * T) * (1 - Nd2) / 100;
  }

  return { price, delta, gamma, vega, theta, rho, d1, d2 };
}

/**
 * Build payoff profile data for chart rendering.
 * Returns an array of { spot, payoff, pnl } objects.
 */
export function buildPayoffData(K, premium, type, spotRange = [0.6, 1.4], steps = 100) {
  const result = [];
  for (let i = 0; i <= steps; i++) {
    const spot = K * (spotRange[0] + (i / steps) * (spotRange[1] - spotRange[0]));
    const payoff = type === 'call'
      ? Math.max(spot - K, 0)
      : Math.max(K - spot, 0);
    result.push({
      spot: parseFloat(spot.toFixed(2)),
      payoff: parseFloat(payoff.toFixed(4)),
      pnl: parseFloat((payoff - premium).toFixed(4)),
    });
  }
  return result;
}

/**
 * Implied volatility via Newton-Raphson bisection.
 * Given a market price, back out the implied vol.
 *
 * @param {number} marketPrice
 * @param {number} S, K, T, r
 * @param {'call'|'put'} type
 * @returns {number|null} implied vol (decimal) or null if not converged
 */
export function impliedVol(marketPrice, S, K, T, r, type = 'call') {
  let sigma = 0.2;
  for (let i = 0; i < 100; i++) {
    const { price, vega } = blackScholes(S, K, T, r, sigma, type);
    const diff = price - marketPrice;
    if (Math.abs(diff) < 1e-6) return sigma;
    const vegaReal = vega * 100; // undo the /100 we did above
    if (Math.abs(vegaReal) < 1e-10) break;
    sigma -= diff / vegaReal;
    if (sigma <= 0) sigma = 1e-4;
  }
  return null;
}
