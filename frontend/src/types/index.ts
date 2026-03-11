export type MarketStatus = 'ACTIVE' | 'CLOSED' | 'RESOLVED' | 'CANCELLED';

export interface Market {
  id: number;
  creator: string;
  description: string;
  endBlock: number;
  totalYes: number;
  totalNo: number;
  status: MarketStatus;
  winningOutcome: boolean | null;
  resolved: boolean;
}

export interface UserBet {
  marketId: number;
  outcome: boolean;
  amount: number;
  claimed: boolean;
}
