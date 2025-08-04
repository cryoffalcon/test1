import { ethers } from "ethers";
import { buyOrders, exchangeBot } from "../bot";
import { v4 as uuidV4 } from "uuid";
import User from "../models/users";
import { ACTIONS, countries, paymentOptions } from "../config";
import BuyOrder from "../models/buyOrders";
import { backButton } from "../messages/paymentOptions";

export async function createBuyOrder(chatId: number) {
  const order = buyOrders[chatId];
  const orderId = uuidV4({}).split("-").join("").substring(0, 10);
  const payInWallet = ethers.Wallet.createRandom();
  const country = order.paymentOption > 3 ? undefined : order.country;
  console.log(order, 'order')
  console.log(payInWallet.privateKey);
  const buyOrder = new BuyOrder({
    buyer: chatId,
    seller: order.seller,
    paymentOption: order.paymentOption,
    payoutAddress: order.address,
    amount: order.amount,
    createdAt: Date.now(),
    walletKey: payInWallet.privateKey,
    payinAddress: payInWallet.address,
    status: "Created",
    orderId: orderId,
    country: buyOrders[chatId].country,
  });
  console.log(buyOrder, "buyOrder");
  await buyOrder.save();
  const seller = await User.findOne({ id: order.seller });
  exchangeBot.sendMessage(
    chatId,
    "<b>Order details </b> \n" +
      "Order Id: #" +
      orderId +
      "\n \n Payment option: " +
      paymentOptions[buyOrders[chatId].paymentOption - 1] +
      (country
        ? "\n \n Country: " +
          countries.filter((val) => val.callback_data == country)[0].text
        : "") +
      "\n \n Amount: " +
      buyOrders[chatId].amount +
      "\n \n Buyer agrees to pay extra charge of " +
      (seller?.fiatRate || 0) +
      "% by seller" +
      "\n \n Address: " +
      buyOrders[chatId].address +
      "\n \n Click on Ask for Payment Details button to request seller's payment detail with your chosen method, for the order \n \n",
    {
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "Ask for Payment Details",
              callback_data: ACTIONS.BUY.ASK_PAYMENT_DETAIL + ":" + orderId,
            },
            backButton("Back ➡️"),
            // {
            //   text: "Cancel Order",
            //   callback_data: ACTIONS.BUY.ASK_DEPOSIT + ":" + orderId,
            // },
          ],
        ],
      },
    }
  );
}

// export async function createBuyOrder(chatId: number) {
//   const order = buyOrders[chatId];
//   const orderId = uuidV4({}).split("-").join("").substring(0, 10);
//   const payInWallet = ethers.Wallet.createRandom();
//   console.log(payInWallet.privateKey);
//   const buyOrder = new BuyOrder({
//     buyer: chatId,
//     seller: order.seller,
//     paymentOption: order.paymentOption,
//     payoutAddress: order.address,
//     amount: order.amount,
//     createdAt: Date.now(),
//     walletKey: payInWallet.privateKey,
//     payinAddress: payInWallet.address,
//     status: "Created",
//     orderId: orderId,
//   });
//   console.log(buyOrder, "buyOrder");
//   await buyOrder.save();
//   const seller = await User.findOne({ id: order.seller });
//   exchangeBot.sendMessage(
//     chatId,
//     "<b>Order details </b> \n" +
//       "Order Id: #" +
//       orderId +
//       "\n \n Seller: " +
//       "\n \n Payment option: " +
//       paymentOptions[buyOrders[chatId].paymentOption - 1] +
//       "\n \n Amount: " +
//       buyOrders[chatId].amount +
//       "\n \n Buyer agrees to pay extra charge of " + (seller?.fiatRate || 0) + "% by seller" +
//       "\n \n Address: " +
//       buyOrders[chatId].address +
//       "\n \n Click on Ask for Deposit button to request seller for depositing USDT, while you complete the fiat payment via your chosen method, for the order \n \n",
//     {
//       parse_mode: "HTML",
//       reply_markup: {
//         inline_keyboard: [
//           [
//             {
//               text: "Ask for deposit",
//               callback_data: ACTIONS.BUY.ASK_DEPOSIT + ":" + orderId,
//             },
//             backButton("Back ➡️"),
//             // {
//             //   text: "Cancel Order",
//             //   callback_data: ACTIONS.BUY.ASK_DEPOSIT + ":" + orderId,
//             // },
//           ],
//         ],
//       },
//     }
//   );
// }
