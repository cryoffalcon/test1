import { InlineKeyboardButton, Message } from "node-telegram-bot-api";
import { exchangeBot } from "../../bot";
import BuyOrder from "../../models/buyOrders";
import { findUserByChatId } from "../../controllers/userController";
import { ACTIONS, countries, paymentOptions } from "../../config";
import { backButton } from "../../messages/paymentOptions";

export default async (message: Message, orderId: string) => {
  if (!orderId) {
    return exchangeBot.sendMessage(message.chat.id, "Invalid OrderId");
  }
  orderId = orderId.replace(/#/g, "");
  orderId = orderId.trim();
  const order = await BuyOrder.findOne({ orderId });
  if (!order) {
    return exchangeBot.sendMessage(message.chat.id, "Invalid Order Id");
  }
  const isBuyer = order.buyer == message.chat.id;
  const isSeller = order.seller == message.chat.id;

  if (!isBuyer && !isSeller) {
    return exchangeBot.sendMessage(
      message.chat.id,
      "You are not able to check this order!"
    );
  }

  const opposit = await findUserByChatId(isBuyer ? order.seller : order.buyer);
  let seller = opposit;
  if (isSeller) {
    seller = await findUserByChatId(message.chat.id);
  }
  const country = order.country;
  const paymentDetail = order.paymentDetail;
  const messageText =
    `<b> Order Status ( orderId : #${order.orderId} )</b> \n \n` +
    `Status: ${order.status} \n\n` +
    (isBuyer
      ? `Seller: ${opposit?.username} \n \n`
      : `Buyer: ${opposit?.username} \n \n`) +
    `Payment System : ${paymentOptions[order.paymentOption - 1] || undefined} \n \n` +
    (country
      ? "Country: " +
        countries.filter((val) => val.callback_data == country)[0].text +
        "\n\n"
      : "") +
    (paymentDetail
      ? `<b> ~~~~~Payment Detail~~~~ </b> \n \n  ${paymentDetail} \n ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ \n\n`
      : "") +
    `Amount : $${order.amount} USD + Extra Charge by Seller ${seller?.fiatRate} % \n \n ` +
    `Total to be paid by Buyer = $${((order.amount * (100 + Number(seller?.fiatRate || 0))) / 100).toFixed(2)} USD \n \n ` +
    (isBuyer
      ? `Address: ${order.payoutAddress} \n\n`
      : `Address to Deposit: ${order.payinAddress} \n\n`) +
    `<b>Please note</b>: Exchange rate for your Local currency to USDT is the day's exchange rate from Google. \n\n` +
    `Please click below buttons to proceed\n`;
  let keyboards: InlineKeyboardButton[][] = [];
  switch (order.status) {
    case "Canceled":
    case "Expired":
    case "Completed":
    case "Rejected":
    case "Confirmed":
      keyboards = [
        [
          {
            text: "Chat with " + (isBuyer ? "Seller" : "Buyer"),
            callback_data: ACTIONS.CHAT + ":" + orderId,
          },
        ],
      ];
      break;
    case "Created":
      if (isBuyer) {
        keyboards = [
          [
            {
              text: "Ask for Payment Details",
              callback_data: ACTIONS.BUY.ASK_PAYMENT_DETAIL + ":" + orderId,
            },
            {
              text: "Chat with " + (isBuyer ? "Seller" : "Buyer"),
              callback_data: ACTIONS.CHAT + ":" + orderId,
            },
            backButton("Back ➡️"),
          ],
        ];
      } else {
        keyboards = [
          [
            {
              text: "Share Detail",
              callback_data: ACTIONS.PAYMENT_DETAIL.SHARE + ":" + orderId,
            },
            {
              text: "Accept",
              callback_data: ACTIONS.ORDER.ACCEPT + ":" + order.orderId,
            },
          ],
          [
            {
              text: "Chat with " + (isBuyer ? "Seller" : "Buyer"),
              callback_data: ACTIONS.CHAT + ":" + orderId,
            },
            {
              text: "Cancel Order",
              callback_data: ACTIONS.ORDER.CANCEL + ":" + orderId,
            },
          ],
        ];
      }
      break;
    case "Accepted":
      if (isBuyer) {
        keyboards = [
          [
            {
              text: "Ask for deposit",
              callback_data: ACTIONS.BUY.ASK_DEPOSIT + ":" + orderId,
            },
            {
              text: "Chat with " + (isBuyer ? "Seller" : "Buyer"),
              callback_data: ACTIONS.CHAT + ":" + orderId,
            },
          ],
        ];
      } else {
        keyboards = [
          [
            {
              text: "Deposited",
              callback_data: ACTIONS.BUY.DEPOSIT_CONFIRM + ":" + orderId,
            },
            {
              text: "Chat with Buyer",
              callback_data: ACTIONS.CHAT + ":" + orderId,
            },
            {
              text: "Reject",
              callback_data: ACTIONS.ORDER.REJECT + ":" + order.orderId,
            },
          ],
        ];
      }
      break;
    case "Deposited":
      if (isBuyer) {
        keyboards = [
          [
            {
              text: "I Paid",
              callback_data: ACTIONS.BUY.ASK_CONFIRM + ":" + orderId,
            },
            {
              text: "Chat with Seller",
              callback_data: ACTIONS.CHAT + ":" + orderId,
            },
          ],
        ];
      }
      break;
    default:
      break;
  }
  exchangeBot.sendMessage(message.chat.id, messageText, {
    parse_mode: "HTML",
    reply_markup: {
      inline_keyboard: keyboards,
    },
  });
};
