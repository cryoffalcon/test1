export type TransactionStatus =
  | "created"
  | "awaiting"
  | "confirmed"
  | "expired"
  | "failed"
  | "success";
export type TDepositOrder = {
  chatId: number;
  orderId: string;
  status: TransactionStatus;
  reserveAmount: number;
  payInAddress: string;
  pvKey: string;
  createdAt: number;
  txHash?: string;
  depositedAmount: number;
};


export type TOrderStatus =
  | "Created"
  | "Accepted"
  | "Rejected"
  | "Deposited"
  | "FiatPaid"
  | "Confirmed"
  | "Completed"
  | "Canceled"
  | "Expired";

export type TOrder = {
  buyer: number;
  orderId: string;
  seller: number;
  paymentOption: number;
  payoutAddress: number;
  amount: number;
  status: TOrderStatus;
  createdAt: number;
  walletKey: string;
  depositedAt: string;
  confirmedAt: string;
  completedAt: string;
  fiatPaidAt: string;
  txHash: string;
  payinAddress: string;
  cancelBy?: number;
  cancelAt?: number;
  paymentDetail?: string;
  country?: string;
};
