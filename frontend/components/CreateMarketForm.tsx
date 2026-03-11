import React, { useState } from 'react';
import { useCurrentBlock } from '../hooks/useCurrentBlock';
import { callCreateMarket } from '../lib/contracts';

interface Props {
  onSuccess: () => void;
}

const MAX_CHARS = 256;

const CreateMarketForm: React.FC<Props> = ({ onSuccess }) => {
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(144);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { blockHeight } = useCurrentBlock();

  const endBlock = blockHeight ? blockHeight + duration : '...';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    callCreateMarket(description, Number(endBlock), {
      onFinish: () => {
        setLoading(false);
        setDescription('');
        setDuration(144);
        onSuccess();
      },
      onCancel: () => setLoading(false),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-[#101624] rounded-lg p-6 space-y-4 w-full max-w-xl mx-auto">
      <label className="block font-semibold text-sm mb-1">Description</label>
      <textarea
        className="w-full rounded border border-gray-700 bg-[#0a0a0f] p-2 text-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        maxLength={MAX_CHARS}
        rows={3}
        value={description}
        onChange={e => setDescription(e.target.value)}
        required
      />
      <div className="flex justify-between text-xs text-gray-400 mb-2">
        <span>{description.length} / {MAX_CHARS} chars</span>
      </div>
      <label className="block font-semibold text-sm mb-1">Duration in blocks</label>
      <input
        type="number"
        min={10}
        className="w-32 rounded border border-gray-700 bg-[#0a0a0f] p-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        value={duration}
        onChange={e => setDuration(Number(e.target.value))}
        required
      />
      <div className="text-xs text-gray-400 mb-2">~144 blocks = 1 day on Stacks</div>
      <div className="text-xs text-blue-400 mb-2">Resolves at block: <span className="font-mono">{endBlock}</span></div>
      {error && <div className="text-red-500 text-sm">{error}</div>}
      <button
        type="submit"
        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition disabled:opacity-60"
        disabled={loading}
      >
        {loading ? 'Creating...' : 'Create Market'}
      </button>
    </form>
  );
};

export default CreateMarketForm;
