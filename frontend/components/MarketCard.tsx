import React, { useState } from 'react';
import { Market } from '../types';
import BetButtons from './BetButtons';
import ResolveButton from './ResolveButton';
import ClaimButton from './ClaimButton';

interface Props {
  market: Market;
  userAddress: string | null;
}

const MarketCard: React.FC<Props> = ({ market, userAddress }) => {
  const [expanded, setExpanded] = useState(false);
  const yes = market.totalYes;
  const no = market.totalNo;
  const total = yes + no;
  const yesPct = total ? (yes / total) * 100 : 50;
  const noPct = total ? (no / total) * 100 : 50;

  return (
    <div className="bg-[#101624] rounded-lg p-5 shadow border border-white/5 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="bg-blue-900 text-blue-300 text-xs font-bold rounded px-2 py-1">#{market.id}</span>
        <span className="text-xs text-gray-400">{market.status}</span>
      </div>
      <div className="text-white font-semibold text-base">
        {expanded || market.description.length <= 100
          ? market.description
          : market.description.slice(0, 100) + '...'}
        {market.description.length > 100 && (
          <button
            className="ml-2 text-blue-400 text-xs underline"
            onClick={() => setExpanded(e => !e)}
          >
            {expanded ? 'Show less' : 'Expand'}
          </button>
        )}
      </div>
      <div className="flex items-center gap-2 w-full">
        <div className="flex-1 h-3 rounded bg-green-500" style={{ width: yesPct + '%' }} />
        <div className="flex-1 h-3 rounded bg-red-500" style={{ width: noPct + '%' }} />
      </div>
      <div className="flex justify-between text-xs text-gray-300">
        <span>YES: {(yes / 1_000_000).toFixed(2)} STX</span>
        <span>NO: {(no / 1_000_000).toFixed(2)} STX</span>
      </div>
      <div className="text-xs text-gray-400">End block: {market.endBlock} | Countdown: [coming soon]</div>
      <div>
        {market.status === 'ACTIVE' && (
          <BetButtons marketId={market.id} onBetPlaced={() => {}} />
        )}
        {market.status === 'CLOSED' && (
          <ResolveButton marketId={market.id} onResolved={() => {}} />
        )}
        {market.status === 'RESOLVED' && userAddress && (
          <ClaimButton marketId={market.id} userAddress={userAddress} onClaimed={() => {}} />
        )}
      </div>
    </div>
  );
};

export default MarketCard;
