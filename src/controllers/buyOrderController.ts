import BuyOrder from "../models/buyOrders";
import { logText } from "../utils/utils";

export async function findBuyOrderById(orderId: string) {
  try {
    return await BuyOrder.findOne({ orderId: orderId });
  } catch (e) {
    logText(e);
  }
}
