import React, { useState } from 'react';
import { callPlaceBet } from '../lib/contracts';

interface Props {
  marketId: number;
  onBetPlaced: () => void;
}

const BetButtons: React.FC<Props> = ({ marketId, onBetPlaced }) => {
  const [amount, setAmount] = useState(1);
  const [loading, setLoading] = useState<'yes' | 'no' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleBet = (outcome: boolean) => {
    setLoading(outcome ? 'yes' : 'no');
    setError(null);
    callPlaceBet(marketId, outcome, amount, {
      onFinish: () => {
        setLoading(null);
        setAmount(1);
        onBetPlaced();
      },
      onCancel: () => setLoading(null),
      userAddress: '', // Will be filled by wallet context in integration
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={1}
          className="w-24 rounded border border-gray-700 bg-[#0a0a0f] p-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={amount}
          onChange={e => setAmount(Number(e.target.value))}
        />
        <span className="text-xs text-gray-400">STX</span>
      </div>
      <div className="flex gap-2">
        <button
          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-lg transition disabled:opacity-60"
          disabled={loading === 'yes'}
          onClick={() => handleBet(true)}
        >
          {loading === 'yes' ? 'Betting...' : 'Bet YES'}
        </button>
        <button
          className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-lg transition disabled:opacity-60"
          disabled={loading === 'no'}
          onClick={() => handleBet(false)}
        >
          {loading === 'no' ? 'Betting...' : 'Bet NO'}
        </button>
      </div>
      <div className="text-xs text-gray-400">Minimum: 1 STX</div>
      {error && <div className="text-red-500 text-xs">{error}</div>}
    </div>
  );
};

export default BetButtons;
