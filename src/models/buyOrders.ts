import mongoose, { ObjectId } from "mongoose";
import { TOrder, TransactionStatus } from "../config/type";

const { Schema } = mongoose;

const buyOrderSchema = new Schema<TOrder>(
  {
    buyer: Number,
    orderId: String,
    seller: Number,
    paymentOption: Number,
    payoutAddress: String,
    amount: Number,
    status: String,
    createdAt: Number,
    walletKey: String,
    payinAddress: String,
    confirmedAt: Number,
    fiatPaidAt: Number,
    depositedAt: Number,
    completedAt: Number,
    txHash: String,
    paymentDetail: String,
    cancelAt: Number,
    cancelBy: Number,
    country: String,
  },
  { timestamps: true }
);

const BuyOrder = mongoose.model("order", buyOrderSchema);
export default BuyOrder;
