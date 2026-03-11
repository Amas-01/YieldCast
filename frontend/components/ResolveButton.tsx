import React, { useState } from 'react';
import { callResolveMarket } from '../lib/contracts';

interface Props {
  marketId: number;
  onResolved: () => void;
}

const ResolveButton: React.FC<Props> = ({ marketId, onResolved }) => {
  const [loading, setLoading] = useState(false);

  const handleResolve = () => {
    setLoading(true);
    callResolveMarket(marketId, {
      onFinish: () => {
        setLoading(false);
        onResolved();
      },
      onCancel: () => setLoading(false),
    });
  };

  return (
    <button
      className="bg-blue-700 hover:bg-blue-800 text-white font-bold py-2 px-4 rounded-lg transition disabled:opacity-60"
      disabled={loading}
      onClick={handleResolve}
      title="Automatic — majority stake side wins"
    >
      {loading ? 'Resolving...' : 'Resolve Market'}
    </button>
  );
};

export default ResolveButton;
