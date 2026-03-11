import { useEffect, useState } from 'react';

export function useCurrentBlock() {
  const [blockHeight, setBlockHeight] = useState<number | null>(null);

  useEffect(() => {
    async function fetchBlock() {
      try {
        const res = await fetch('https://api.testnet.hiro.so/v2/info');
        const data = await res.json();
        setBlockHeight(data.stacks_tip_height);
      } catch {
        setBlockHeight(null);
      }
    }
    fetchBlock();
    const interval = setInterval(fetchBlock, 30000);
    return () => clearInterval(interval);
  }, []);

  return { blockHeight };
}
