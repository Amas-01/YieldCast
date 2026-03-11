import { useEffect, useState, useCallback } from 'react';
import { getMarketCount, getMarket } from '../lib/contracts';
import { Market } from '../types';

export function useMarkets() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMarkets = useCallback(async () => {
    setLoading(true);
    const count = await getMarketCount();
    const arr: Market[] = [];
    for (let i = 1; i <= count; i++) {
      const m = await getMarket(i);
      if (m) arr.push(m);
    }
    setMarkets(arr);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchMarkets();
    const interval = setInterval(fetchMarkets, 15000);
    return () => clearInterval(interval);
  }, [fetchMarkets]);

  return { markets, loading, refetch: fetchMarkets };
}
