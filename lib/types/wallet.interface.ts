
export interface IWallet {
  transactionsHistoryIds: any[];
  _id: string;
  userId: string;
  organizationId: string;
  currency: string;
  isActive: boolean;
  isFrozen: boolean;
  balance: number;
  createdAt: string;
  updatedAt: string;
  __v: number;
  lastTransactionDate: string;
  id: string;
}
