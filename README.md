# Markets Terminal

A financial markets web application built to demonstrate practical understanding of derivatives pricing, market data, and macro analysis — built by a finance student targeting Sales roles in financial markets.

![Markets Terminal](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Black-Scholes](https://img.shields.io/badge/Model-Black--Scholes%201973-1a1a1a)
![Alpha Vantage](https://img.shields.io/badge/Data-Alpha%20Vantage-brightgreen)

---

## Features

### Dashboard
- Live quotes for CAC 40, S&P 500, EUR/USD, and VIX (refreshed every 60s via Alpha Vantage)
- Fixed Income & Commodities monitor: OAT, Bund, BTP 10Y spreads, Brent Crude, Gold
- Intraday price chart for CAC 40

### Options Pricer (Black-Scholes)
Full European option pricing engine with real-time Greeks computation:

| Parameter | Description |
|-----------|-------------|
| **S** | Current spot price |
| **K** | Strike price |
| **T** | Time to maturity (years) |
| **σ** | Implied volatility |
| **r** | Risk-free rate |

**Greeks computed:**

| Greek | Interpretation |
|-------|---------------|
| **Δ Delta** | Option price sensitivity to spot |
| **Γ Gamma** | Rate of change of delta (convexity) |
| **ν Vega** | Sensitivity to a 1% move in implied vol |
| **Θ Theta** | Time decay per calendar day |
| **ρ Rho** | Sensitivity to a 1% move in the risk-free rate |

The payoff chart visualises both gross payoff and P&L net of premium at expiry, with the strike clearly referenced.

### Macro
- ECB and Fed policy rate tracker with last move history
- EUR yield curve: Bund vs OAT from 3M to 30Y
- Key indicators: Euribor 3M/6M, HICP, CPI, PMI Composite, BTP-Bund spread, Gold

---

## Black-Scholes Model

The Black-Scholes formula (1973) for a European call option:

```
C = S·N(d₁) − K·e^(−rT)·N(d₂)

d₁ = [ln(S/K) + (r + σ²/2)·T] / (σ·√T)
d₂ = d₁ − σ·√T
```

Where `N(·)` is the cumulative standard normal distribution.

For a European put:
```
P = K·e^(−rT)·N(−d₂) − S·N(−d₁)
```

**Assumptions:** log-normal price process, constant volatility, no dividends, continuous trading, no arbitrage.

The implementation uses the Abramowitz & Stegun polynomial approximation for N(·), which achieves accuracy to 7 decimal places.

---

## Getting Started

### Prerequisites
- Node.js ≥ 16
- A free [Alpha Vantage API key](https://www.alphavantage.co/support/#api-key)

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/markets-terminal.git
cd markets-terminal
npm install
```

### Configuration

```bash
cp .env.example .env
```

Edit `.env` and add your Alpha Vantage API key:
```
REACT_APP_AV_API_KEY=your_key_here
```

> **Note:** The free Alpha Vantage tier allows 25 requests/day. If the limit is reached, the app falls back to simulated data automatically.

### Run

```bash
npm start
```

The app opens at `http://localhost:3000`.

---

## Project Structure

```
src/
├── components/
│   ├── Dashboard.jsx      # Market quotes, intraday chart, fixed income table
│   ├── OptionsPricer.jsx  # Black-Scholes engine, Greeks, payoff chart
│   └── Macro.jsx          # Yield curve, central bank rates, macro indicators
├── hooks/
│   └── useMarketData.js   # Alpha Vantage fetcher with simulated fallback
├── utils/
│   └── blackScholes.js    # Pricing functions: BS formula, Greeks, payoff, implied vol
├── App.jsx                # Root component, tab navigation, theme
└── index.js               # React entry point
```

---

## Tech Stack

| Layer | Choice | Reason |
|-------|--------|--------|
| UI Framework | React 18 | Industry standard, component-based |
| Charts | Recharts | Declarative, lightweight |
| Market Data | Alpha Vantage | Free, reliable, covers equities & FX |
| Styling | CSS variables | Light/dark mode, zero dependencies |
| Pricing | Custom JS | Full control over the model implementation |

---

## About

Built as a personal project during a gap year between a Master Grande École at Rennes School of Business (specialisation Investment Banking) and an alternance position in financial markets Sales. Prior experience includes Cross-Asset Sales at Saxo Bank Paris and Private Banking at BNP Paribas Wealth Management.

The goal was to go beyond theoretical knowledge — understanding Black-Scholes by implementing it from scratch, including all five Greeks, the implied volatility back-solver (Newton-Raphson), and a payoff visualiser.

---

## Roadmap

- [ ] Implied volatility surface (vol smile / skew)
- [ ] Multi-leg strategies: straddle, strangle, call spread, risk reversal
- [ ] Historical volatility computation from real price data
- [ ] Dividend-adjusted Black-Scholes (Merton 1973)
- [ ] P&L attribution by Greek

---

## License

MIT
