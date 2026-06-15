import { useState, useEffect, useCallback } from 'react';

const BASE_URL = 'https://www.alphavantage.co/query';

/**
 * Fetches real-time quote for a given symbol from Alpha Vantage.
 * Falls back to simulated data if API key is not set or quota exceeded.
 */
export function useMarketData(apiKey) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Simulated baseline values (used as fallback or when no API key)
  const SIMULATED = {
    CAC40:  { price: 8241, change: 0.83, name: 'CAC 40' },
    SP500:  { price: 5487, change: 0.41, name: 'S&P 500' },
    EURUSD: { price: 1.0842, change: -0.12, name: 'EUR/USD' },
    VIX:    { price: 16.4, change: 0.9, name: 'VIX' },
    GOLD:   { price: 3320, change: 1.22, name: 'Gold (XAU/USD)' },
    OIL:    { price: 73.8, change: -0.64, name: 'Brent Crude' },
  };

  const addNoise = (base, amp) => base + (Math.random() - 0.5) * amp;

  const getSimulated = useCallback(() => ({
    CAC40:  { ...SIMULATED.CAC40,  price: addNoise(SIMULATED.CAC40.price,  15) },
    SP500:  { ...SIMULATED.SP500,  price: addNoise(SIMULATED.SP500.price,  8)  },
    EURUSD: { ...SIMULATED.EURUSD, price: parseFloat(addNoise(SIMULATED.EURUSD.price, 0.002).toFixed(4)) },
    VIX:    { ...SIMULATED.VIX,    price: parseFloat(addNoise(SIMULATED.VIX.price, 0.3).toFixed(1)) },
    GOLD:   { ...SIMULATED.GOLD,   price: addNoise(SIMULATED.GOLD.price,   12) },
    OIL:    { ...SIMULATED.OIL,    price: parseFloat(addNoise(SIMULATED.OIL.price, 0.5).toFixed(2)) },
  }), []); // eslint-disable-line

  const fetchReal = useCallback(async () => {
    if (!apiKey || apiKey === 'YOUR_API_KEY') {
      setData(getSimulated());
      setLastUpdated(new Date());
      setLoading(false);
      return;
    }

    try {
      // Alpha Vantage free tier: 25 req/day — fetch only key symbols
      const symbols = [
        { key: 'SP500',  sym: 'SPY',    fn: 'GLOBAL_QUOTE' },
        { key: 'EURUSD', sym: 'EUR/USD', fn: 'CURRENCY_EXCHANGE_RATE' },
        { key: 'GOLD',   sym: 'XAUUSD', fn: 'CURRENCY_EXCHANGE_RATE' },
      ];

      const results = {};

      for (const { key, sym, fn } of symbols) {
        let url;
        if (fn === 'GLOBAL_QUOTE') {
          url = `${BASE_URL}?function=GLOBAL_QUOTE&symbol=${sym}&apikey=${apiKey}`;
        } else {
          const [from, to] = sym.split('');
          url = `${BASE_URL}?function=CURRENCY_EXCHANGE_RATE&from_currency=${sym.slice(0,3)}&to_currency=${sym.slice(3)}&apikey=${apiKey}`;
        }

        const res = await fetch(url);
        const json = await res.json();

        if (json['Global Quote']) {
          const q = json['Global Quote'];
          results[key] = {
            name: key,
            price: parseFloat(q['05. price']),
            change: parseFloat(q['10. change percent'].replace('%', '')),
          };
        } else if (json['Realtime Currency Exchange Rate']) {
          const q = json['Realtime Currency Exchange Rate'];
          results[key] = {
            name: key,
            price: parseFloat(q['5. Exchange Rate']),
            change: 0,
          };
        }
      }

      // Merge with simulated for symbols not fetched (CAC40, VIX, OIL)
      setData({ ...getSimulated(), ...results });
      setLastUpdated(new Date());
      setLoading(false);
    } catch (err) {
      console.warn('Alpha Vantage fetch failed, falling back to simulated data.', err);
      setError('API unavailable — showing simulated data.');
      setData(getSimulated());
      setLastUpdated(new Date());
      setLoading(false);
    }
  }, [apiKey, getSimulated]);

  useEffect(() => {
    fetchReal();
    // Refresh every 60s (Alpha Vantage free tier limit)
    const interval = setInterval(fetchReal, 60000);
    return () => clearInterval(interval);
  }, [fetchReal]);

  return { data, loading, error, lastUpdated, refresh: fetchReal };
}

/**
 * Hook to generate intraday simulated price series for a chart.
 */
export function useIntradayData(basePrice = 8241, points = 78) {
  const [series, setSeries] = useState([]);

  useEffect(() => {
    const data = [];
    let price = basePrice * 0.985;
    for (let i = 0; i < points; i++) {
      const t = new Date(2026, 5, 15, 9, i * 5);
      price += (Math.random() - 0.47) * basePrice * 0.0012;
      data.push({
        time: `${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`,
        price: parseFloat(price.toFixed(2)),
      });
    }
    setSeries(data);
  }, [basePrice, points]);

  return series;
}
