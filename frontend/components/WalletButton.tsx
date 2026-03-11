import { useConnect } from '@stacks/connect-react';
import React from 'react';

function truncateAddress(address: string) {
  return address.slice(0, 6) + '...' + address.slice(-4);
}

const WalletButton: React.FC = () => {
  const { authOptions, userSession, showConnect, signOut } = useConnect();
  const isSignedIn = userSession?.isUserSignedIn();
  const address = isSignedIn ? userSession.loadUserData().profile.stxAddress.testnet : null;

  return (
    <div>
      {!isSignedIn ? (
        <button
          onClick={() => showConnect()}
          className="bg-[#0a1628] text-white rounded-lg px-4 py-2 font-semibold hover:bg-blue-600 transition"
        >
          Connect Wallet
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <span className="bg-gray-800 rounded px-2 py-1 text-xs font-mono">
            {truncateAddress(address)}
          </span>
          <button
            onClick={() => signOut()}
            className="bg-[#0a1628] text-white rounded-lg px-3 py-1 text-xs hover:bg-blue-600 transition"
          >
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
};

export default WalletButton;
