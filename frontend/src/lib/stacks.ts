import { StacksTestnet, StacksMainnet } from '@stacks/network';

export const NETWORK = process.env.NEXT_PUBLIC_NETWORK === 'mainnet'
  ? new StacksMainnet()
  : new StacksTestnet();

export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '';
export const CONTRACT_NAME = process.env.NEXT_PUBLIC_CONTRACT_NAME || 'market-core';
export const CONTRACT_PRINCIPAL = `${CONTRACT_ADDRESS}.${CONTRACT_NAME}`;

export const microToSTX = (micro: number): string =>
  (micro / 1_000_000).toFixed(6);

export const stxToMicro = (stx: number): number =>
  Math.floor(stx * 1_000_000);
