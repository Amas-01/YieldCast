import React, { useEffect, useState } from 'react';
import { getUserBet, getMarket } from '../lib/contracts';

interface Props {
  marketId: number;
  userAddress: string;
  onClaimed: () => void;
}

const ClaimButton: React.FC<Props> = ({ marketId, userAddress, onClaimed }) => {
  const [loading, setLoading] = useState(false);
  const [bet, setBet] = useState<any>(null);
  const [market, setMarket] = useState<any>(null);
  const [claimed, setClaimed] = useState(false);
  const [payout, setPayout] = useState<number | null>(null);

  useEffect(() => {
    getUserBet(marketId, userAddress, true).then(b => {
      if (b && !b.claimed) {
        setBet(b);
        setClaimed(false);
      } else if (b && b.claimed) {
        setClaimed(true);
      } else {
        setBet(null);
      }
    });
    getMarket(marketId).then(setMarket);
  }, [marketId, userAddress]);

  useEffect(() => {
    if (bet && market) {
      const totalPool = market.totalYes + market.totalNo;
      const winningPool = market.winningOutcome ? market.totalYes : market.totalNo;
      setPayout(Math.floor((bet.amount * totalPool) / winningPool) / 1_000_000);
    }
  }, [bet, market]);

  if (!bet) return null;
  if (claimed) return <span className="text-green-400 font-bold">Claimed</span>;

  return (
    <button
      className="bg-green-700 hover:bg-green-800 text-white font-bold py-2 px-4 rounded-lg transition disabled:opacity-60"
      disabled={loading}
      onClick={() => {
        setLoading(true);
        // callClaimWinnings(marketId, ...)
        setTimeout(() => {
          setLoading(false);
          setClaimed(true);
          onClaimed();
        }, 2000);
      }}
    >
      {loading ? 'Claiming...' : `Claim Winnings${payout ? ` (${payout} STX)` : ''}`}
    </button>
  );
};

export default ClaimButton;
