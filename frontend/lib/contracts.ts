import {
  callReadOnlyFunction,
  uintCV,
  boolCV,
  stringUtf8CV,
  principalCV,
  cvToValue,
  PostConditionMode,
  makeStandardSTXPostCondition,
  FungibleConditionCode,
} from '@stacks/transactions';
import { openContractCall } from '@stacks/connect';
import { NETWORK, CONTRACT_ADDRESS, CONTRACT_NAME, stxToMicro } from './stacks';
import type { Market, UserBet, TxCallbacks } from '../types';

export async function getMarket(marketId: number): Promise<Market | null> {
  const result = await callReadOnlyFunction({
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: 'get-market',
    functionArgs: [uintCV(marketId)],
    network: NETWORK,
    senderAddress: CONTRACT_ADDRESS,
  });
  const value = cvToValue(result);
  if (value === 'none') return null;
  // Parse Clarity tuple to Market
  const m = value.value;
  return {
    id: marketId,
    creator: m.creator.value,
    description: m.description.value,
    endBlock: Number(m['end-block-height'].value),
    totalYes: Number(m['total-yes'].value),
    totalNo: Number(m['total-no'].value),
    status: m.resolved.value ? (m['winning-outcome'].type === 'some' ? 'RESOLVED' : 'CLOSED') : (Date.now() / 1000 < m['end-block-height'].value ? 'ACTIVE' : 'CLOSED'),
    winningOutcome: m['winning-outcome'].type === 'some' ? m['winning-outcome'].value.value : null,
    resolved: m.resolved.value,
  };
}

export async function getUserBet(marketId: number, userAddress: string, outcome: boolean): Promise<UserBet | null> {
  const result = await callReadOnlyFunction({
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: 'get-user-bet',
    functionArgs: [uintCV(marketId), principalCV(userAddress), boolCV(outcome)],
    network: NETWORK,
    senderAddress: userAddress,
  });
  const value = cvToValue(result);
  if (value === 'none') return null;
  const b = value.value;
  return {
    marketId,
    outcome,
    amount: Number(b.amount.value),
    claimed: b.claimed.value,
  };
}

export async function getMarketCount(): Promise<number> {
  const result = await callReadOnlyFunction({
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: 'get-market-count',
    functionArgs: [],
    network: NETWORK,
    senderAddress: CONTRACT_ADDRESS,
  });
  return Number(cvToValue(result));
}

export function callCreateMarket(description: string, endBlockHeight: number, cb: TxCallbacks): void {
  openContractCall({
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: 'create-market',
    functionArgs: [stringUtf8CV(description), uintCV(endBlockHeight)],
    network: NETWORK,
    onFinish: cb.onFinish,
    onCancel: cb.onCancel,
  });
}

export function callPlaceBet(marketId: number, outcome: boolean, amountSTX: number, cb: TxCallbacks): void {
  openContractCall({
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: 'place-bet',
    functionArgs: [uintCV(marketId), boolCV(outcome), uintCV(stxToMicro(amountSTX))],
    network: NETWORK,
    postConditionMode: PostConditionMode.Deny,
    postConditions: [
      makeStandardSTXPostCondition(
        cb.userAddress,
        FungibleConditionCode.Equal,
        stxToMicro(amountSTX)
      ),
    ],
    onFinish: cb.onFinish,
    onCancel: cb.onCancel,
  });
}

export function callResolveMarket(marketId: number, cb: TxCallbacks): void {
  openContractCall({
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: 'resolve-market',
    functionArgs: [uintCV(marketId)],
    network: NETWORK,
    onFinish: cb.onFinish,
    onCancel: cb.onCancel,
  });
}

export function callClaimWinnings(marketId: number, cb: TxCallbacks): void {
  openContractCall({
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: 'claim-winnings',
    functionArgs: [uintCV(marketId)],
    network: NETWORK,
    onFinish: cb.onFinish,
    onCancel: cb.onCancel,
  });
}
