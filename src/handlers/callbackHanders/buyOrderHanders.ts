import { Wallet, ethers } from "ethers";
import { buyOrders, exchangeBot, userSteps } from "../../bot";
import { ACTIONS, countries, paymentOptions, steps } from "../../config";
import { findBuyOrderById } from "../../controllers/buyOrderController";
import { findUserByChatId } from "../../controllers/userController";

import {
  backButton,
  showAvailablePaymentOptionsButton,
} from "../../messages/paymentOptions";

import { config } from "dotenv";
import { UsdtContract, provider, withdraw } from "../../services/service";
import { logText } from "../../utils/utils";
import BuyOrder from "../../models/buyOrders";
import User from "../../models/users";
import { TOrder } from "../../config/type";
import { CallbackQuery } from "node-telegram-bot-api";
config();
export async function buyPaymentOptionCallBackHandler(
  chatId: number,
  paymentOption: number,
  messageId: number
) {
  console.log("buy payment option");
  buyOrders[chatId] = buyOrders[chatId] || {};
  buyOrders[chatId].paymentOption = paymentOption;
  userSteps[chatId] = steps.buyAmount;

  exchangeBot.editMessageText("Input the amount to buy from this seller", {
    message_id: messageId,
    chat_id: chatId,
  });
}

export async function buySellerCallBackHandler(callback_query: CallbackQuery) {
  const chatId = callback_query.message?.chat.id!;
  const messageId = callback_query.message?.message_id;

  const [_, seller, paymentOption, countryId] = callback_query.data!.split(":");

  buyOrders[chatId] = buyOrders[chatId] || {};
  buyOrders[chatId].seller = seller;
  buyOrders[chatId].country = countryId;

  const sellerData = await findUserByChatId(Number(seller));

  const receiveOptions = sellerData?.payment_options;
  if (receiveOptions && receiveOptions?.length > 0) {
    showAvailablePaymentOptionsButton(chatId, receiveOptions, messageId!);
  } else {
    exchangeBot.editMessageText(
      "This seller didn't register receiving payment option yet!",
      {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [[backButton("Back ➡️")]],
        },
      }
    );
  }
}

export async function buyAskConfirmCallBackHandler(
  chatId: number,
  orderId: string
) {
  const order = await findBuyOrderById(orderId);

  const buyer = await findUserByChatId(chatId);
  if (order && buyer) {
    if (order.status !== "Deposited") {
      return exchangeBot.sendMessage(
        order.buyer,
        "This order has been already confirmed! \n status :  " + order.status
      );
    }
    const seller = await findUserByChatId(order.seller);
    const paymentDetail = order?.paymentDetail;
    exchangeBot.sendMessage(
      chatId,
      `<b>Order Status </b>(#${orderId}) \n \n ${order.status}  \n waiting for confirmation ... `,
      { parse_mode: "HTML" }
    );
    const country = order.country;
    exchangeBot.sendMessage(
      order.seller,
      "<b>Payment Confirmation! (" +
      order.orderId +
      ") </b> \n \n" +
      `The buyer asking for payment confirmation for order (${order.orderId}). \n\n` +
      (country
        ? "Country: " +
        countries.filter((val) => val.callback_data == country)[0].text +
        "\n\n"
        : "") +
      (paymentDetail
        ? `<b> ~~~~~Payment Detail~~~~ </b> \n \n  ${paymentDetail} \n ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ \n\n`
        : "") +
      `Amount : $${order.amount} + Extra Charge by Seller ${seller?.fiatRate || 0} %\n\n` +
      `Total paid by Buyer : $${((order.amount * (100 + Number(seller?.fiatRate || 0))) / 100).toFixed(2)} USD \n\n` +
      `Payment System : ${paymentOptions[order.paymentOption - 1]} \n\n` +
      `Please note: Exchange rate for your Local currency to USDT is the day's exchange rate from Google. \n\n`,
      {
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: "Confirm - Yes",
                callback_data: ACTIONS.BUY.CONFIRMED + ":" + order.orderId,
              },
            ],
            [
              {
                text: "Confirm - No",
                callback_data: ACTIONS.BUY.NOTRECEIVED + ":" + order.orderId,
              },
            ],
            [
              {
                text: "Chat with Buyer",
                callback_data: ACTIONS.CHAT + ":" + orderId,
              },
            ],
          ],
        },
      }
    );
  }
}

export async function BuyOrderConfirmed(orderId: string) {
  try {
    const order = await findBuyOrderById(orderId);
    if (order) {
      order.status = "Confirmed";
      await order.save();
      const country = order?.country;
      const paymentDetail = order?.paymentDetail;
      exchangeBot
        .sendMessage(order.seller, "Thanks for your confirmation")
        .then()
        .catch();
      exchangeBot
        .sendMessage(
          order.buyer,
          `<b> Order Status</b> (#${orderId}) \n \n` +
          `Status : Confirmed \n \n` +
          `Payment System : ${paymentOptions[order.paymentOption - 1]} \n \n` +
          (country
            ? "Country: " +
            countries.filter((val) => val.callback_data == country)[0]
              .text +
            "\n\n"
            : "") +
          (paymentDetail
            ? `<b> ~~~~~Payment Detail~~~~ </b> \n \n  ${paymentDetail} \n ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ \n\n`
            : "") +
          `Amount : $${order.amount} \n \n` +
          `Receive address : ${order.payoutAddress} \n \n` +
          `We are sending USDT BEP20 to your address. It will take a few minutes`,
          { parse_mode: "HTML" }
        )
        .then()
        .catch();
      sendBuyPayment(order);
    }
  } catch (e) {
    logText(e);
  }
}

export async function sendBuyPayment(order: TOrder) {
  try {
    console.log(
      order.payoutAddress,
      ethers.utils.parseUnits(order.amount.toString(), "18"),
      UsdtContract.address
    );
    const result = await UsdtContract.transfer(
      order.payoutAddress,
      ethers.utils.parseUnits(order.amount.toString(), "18")
    );

    await result.wait();
    const txHash = result.hash;
    exchangeBot.sendMessage(
      order.buyer,
      `<b>Order Status (${order.orderId})</b> \n \n` +
      `status : Completed\n \n` +
      `Amount : $${order.amount}\n \n` +
      `receive address : ${order.payoutAddress} \n \n` +
      `Txhash : ${txHash} \n \n`,
      {
        parse_mode: "HTML",
      }
    );
    const seller = await User.findOne({ id: order.seller });
    if (seller) {
      seller.balance = (seller.balance || 0) - order.amount;
      await seller.save();
    }
    BuyOrder.updateOne({ orderId: order.orderId }, { status: "Completed" });
  } catch (e) {
    logText(e);
  }
}

export async function askDepositOrder(
  callbackQuery: CallbackQuery,
  orderId: string
) {
  try {
    const order = await BuyOrder.findOne({ orderId: orderId }).exec();
    const buyer = await findUserByChatId(order?.buyer!);
    const seller = await findUserByChatId(order?.seller!);
    const country = order?.country;
    const paymentDetail = order?.paymentDetail;

    if (order && buyer) {
      if (order.status !== "Created") {
        if (order.status === "Accepted") {
          return exchangeBot.sendMessage(
            order.seller,
            `<b> Ask for deposit ( orderId : #${order.orderId} ) </b> \n \n` +
            `Payment System: ${paymentOptions[order.paymentOption - 1]} \n\n` +
            (country
              ? "Country: " +
              countries.filter((val) => val.callback_data == country)[0]
                .text +
              "\n\n"
              : "") +
            (paymentDetail
              ? `<b> ~~~~~Payment Detail~~~~ </b> \n \n  ${paymentDetail} \n ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ \n\n`
              : "") +
            `Amount : $${order.amount} USD + Extra Charge by Seller ${seller?.fiatRate} % \n \n ` +
            `Total to be paid by Buyer = $${((order.amount * (100 + Number(seller?.fiatRate || 0))) / 100).toFixed(2)} USD \n \n ` +
            `Payment System : ${paymentOptions[order.paymentOption - 1] || undefined} \n \n` +
            `Send USDT to this BEP20 Address \n ${order.payinAddress} \n \n ` +
            `Click Deposited button after you have sent USDT BEP20 \n \n \n ` +
            `Please note: Exchange rate for your Local currency to USDT is the day's exchange rate from Google. \n`,
            {
              parse_mode: "HTML",
              reply_markup: {
                inline_keyboard: [
                  [
                    {
                      text: "Deposited",
                      callback_data:
                        ACTIONS.BUY.DEPOSIT_CONFIRM + ":" + order.orderId,
                    },
                    {
                      text: "Chat with Seller",
                      callback_data: ACTIONS.CHAT + ":" + orderId,
                    },
                    {
                      text: "Reject",
                      callback_data: ACTIONS.ORDER.REJECT + ":" + order.orderId,
                    },

                  ],
                ],
              },
            }
          );
        }
        return exchangeBot.sendMessage(
          order.buyer,
          "This order has already processed to next phase \n \n status:" +
          order.status
        );
      }
      const wallet = new Wallet(order.walletKey, provider);
      exchangeBot.sendMessage(order.buyer, "Await Seller to deposit crypto 😲");
      await exchangeBot.sendMessage(
        order.seller!,
        `<b> Ask for deposit ( orderId : #${order.orderId} </b> \n \n` +
        `Payment System: ${paymentOptions[order.paymentOption - 1]} \n\n` +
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
        `Send USDT to this BEP20 Address \n ${wallet.address} \n \n ` +
        `Click Deposited button after you have sent USDT BEP20 \n \n\n` +
        `<b>Please note </b>: Exchange rate for your Local currency to USDT is the day's exchange rate from Google.\n`,
        {
          parse_mode: "HTML",
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: "Accept",
                  callback_data: ACTIONS.ORDER.ACCEPT + ":" + order.orderId,
                },
                {
                  text: "Deposited",
                  callback_data:
                    ACTIONS.BUY.DEPOSIT_CONFIRM + ":" + order.orderId,
                },
              ],
              [
                {
                  text: "Chat with Buyer",
                  callback_data: ACTIONS.CHAT + ":" + orderId,
                },
                {
                  text: "Reject",
                  callback_data: ACTIONS.ORDER.REJECT + ":" + order.orderId,
                },
              ],
            ],
          },
        }
      );
    }
  } catch (e) {
    logText(e);
  }
}

export async function depositConfirmOrder(
  callback_query: CallbackQuery,
  orderId: string
) {
  try {
    const order = await BuyOrder.findOne({ orderId });
    if (order) {
      if (order.status !== "Accepted") {
        return exchangeBot.sendMessage(
          order.seller,
          "Order status : " + order.status,
          {
            parse_mode: "HTML",

          }
        );
      }
      const seller = await findUserByChatId(order.seller!);
      const wallet = new Wallet(order.walletKey!, provider);
      const balance = await UsdtContract.balanceOf(wallet.address);
      console.log(balance, "balance");
      if (balance.gte(ethers.utils.parseUnits(order.amount.toString(), "18"))) {
        order.status = "Deposited";
        await order.save();
        exchangeBot.sendMessage(
          order.seller,
          "Order status : " + order.status,
          {
            parse_mode: "HTML",
          }
        );
        const country = order?.country;
        const paymentDetail = order?.paymentDetail;
        await exchangeBot.sendMessage(
          order.buyer,
          `<b>Order Status (#${order.orderId}) </b> \n \n` +
          `Status: ${order.status} \n\n ` +
          `Payment system : ${paymentOptions[order.paymentOption - 1] || undefined} \n \n` +
          (country
            ? "Country: " +
            countries.filter((val) => val.callback_data == country)[0]
              .text +
            "\n\n"
            : "") +
          (paymentDetail
            ? `<b> ~~~~~Payment Detail~~~~ </b> \n \n  ${paymentDetail} \n ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ \n\n`
            : "") +
          `Your Address : ${order.payoutAddress} \n \n` +
          `Seller deposited ${order.amount} USDT BEP20 \n \n` +
          `Please pay amount of $${((order.amount * (100 + Number(seller?.fiatRate || 0))) / 100).toFixed(2)} to seller for receiving your USDT and click below button to confirm your payment \n\n` +
          `<b>Please note </b>: Exchange rate for your Local currency to USDT is the day's exchange rate from Google.\n`,
          {
            parse_mode: "HTML",
            reply_markup: {
              inline_keyboard: [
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
              ],
            },
          }
        );
        withdraw(order);
      } else {
        exchangeBot.sendMessage(order.seller, "Insufficient balance");
      }
    }
  } catch (e) {
    logText(e);
  }
}
export async function RejectOrder(
  callback_query: CallbackQuery,
  orderId: string
) {
  try {
    const order = await BuyOrder.findOne({ orderId });
    if (order) {
      if (order.status !== "Created") {
        return exchangeBot.sendMessage(
          order.seller,
          "This order is can't be rejected as this order has already been " +
          order.status.toLowerCase()
        );
      }

      order.status = "Rejected";
      const country = order?.country;
      const paymentDetail = order?.paymentDetail;
      await order.save();
      exchangeBot.deleteMessage(
        order.seller,
        callback_query.message?.message_id!
      );
      const seller = await findUserByChatId(order.seller);
      exchangeBot.sendMessage(order.seller, "Order status : " + order.status);
      await exchangeBot.sendMessage(
        order.buyer,
        `<b>Order Status (#${order.orderId}) </b> \n \n` +
        `Status: ${order.status} \n ` +
        `Your Address : ${order.payoutAddress} \n \n` +
        `Payment system : ${paymentOptions[order.paymentOption - 1] || undefined} \n \n` +
        (country
          ? "Country: " +
          countries.filter((val) => val.callback_data == country)[0].text +
          "\n\n"
          : "") +
        (paymentDetail
          ? `<b> ~~~~~Payment Detail~~~~ </b> \n \n  ${paymentDetail} \n ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ \n\n`
          : ""),
        {
          parse_mode: "HTML",
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: "Chat with Seller",
                  callback_data: ACTIONS.CHAT + ":" + orderId,
                },
              ],
            ],
          }
        }
      );
    }
  } catch (e) {
    logText(e);
  }
}
export async function AcceptOrder(
  callback_query: CallbackQuery,
  orderId: string
) {
  try {
    const order = await BuyOrder.findOne({ orderId });
    if (order) {
      if (order.status !== "Created") {
        return exchangeBot.sendMessage(
          order.seller,
          "Order status : " + order.status,
          {
            reply_markup: {
              inline_keyboard: [
                [
                  {
                    text: "Deposited",
                    callback_data:
                      ACTIONS.BUY.DEPOSIT_CONFIRM + ":" + order.orderId,
                  },

                  {
                    text: "Chat with Buyer",
                    callback_data: ACTIONS.CHAT + ":" + orderId,
                  },
                ],
              ],
            },
          }
        );
      }

      order.status = "Accepted";
      await order.save();
      // exchangeBot.deleteMessage(order.seller, callback_query.message?.message_id!);

      exchangeBot.sendMessage(order.seller, "Order status : " + order.status);
      await exchangeBot.sendMessage(
        order.buyer,
        `<b>Order Status (#${order.orderId}) </b> \n \n` +
        `Status: ${order.status} \n ` +
        `This order has been accepted by seller, Please Wait for the buyer for depositing USDT, BOT will confirm, once seller successfully deposits USDT. Please DO NOT make FIAT Payment until BOT confirms Deposit of USDT from seller`,
        {
          parse_mode: "HTML",
          reply_markup: {
            inline_keyboard: [[
              {
                text: "Chat with Seller",
                callback_data: ACTIONS.CHAT + ":" + orderId,
              },
            ]]
          }
        }
      );
    }
  } catch (e) {
    logText(e);
  }
}

export async function cancelOrderHandler(chatId: number, orderId: string) {
  const orderData = await BuyOrder.findOne({ orderId });
  if (orderData) {
    if (orderData.status === "Deposited" || orderData.status === "Created") {
      orderData.cancelBy = chatId;
      orderData.cancelAt = Date.now();
      orderData.status = "Canceled";
      await orderData.save();
      const canceledBy = chatId === orderData.seller ? "Seller" : "Buyer";
      exchangeBot.sendMessage(
        orderData.seller,
        `⚠️ Order (#${orderData.orderId}) is canceled by ${canceledBy} `
      );
      exchangeBot.sendMessage(
        orderData.buyer,
        `⚠️ Order (#${orderData.orderId}) is canceled by ${canceledBy} `
      );
    } else {
      exchangeBot.sendMessage(
        chatId,
        "⚠️ This order has limited cancellation with current status."
      );
    }
  }
}
