import { Wallet, ethers } from "ethers";
import { buyOrders, exchangeBot, userSteps } from "../../bot";
import {
  ACTIONS,
  COMMNADS,
  countries,
  paymentOptions,
  steps,
} from "../../config";
import { findBuyOrderById } from "../../controllers/buyOrderController";
import { findUserByChatId } from "../../controllers/userController";

import { config } from "dotenv";
import { UsdtContract, provider, withdraw } from "../../services/service";
import { logText } from "../../utils/utils";
import BuyOrder from "../../models/buyOrders";
import User from "../../models/users";
import { TOrder } from "../../config/type";
import { CallbackQuery, InlineKeyboardButton } from "node-telegram-bot-api";
import callbackHanders from ".";
import { countrylist } from "../../messages/buyOptions";
config();
export async function askForPaymentDetailsCallBackHandler(
  chatId: number,
  orderId: string
) {
  const orderData = await BuyOrder.findOne({ orderId: orderId });
  const country = orderData?.country;
  const paymentOption = orderData?.paymentOption;
  if (orderData) {
    const buyer = await findUserByChatId(chatId);
    exchangeBot.sendMessage(
      orderData.seller,
      "<b>Request for the Payment detail (order: #" +
        orderData.orderId +
        "</b>" +
        "\n \n Payment option: " +
        paymentOptions[orderData.paymentOption - 1] +
        (country
          ? "\n \n Country: " +
            countries.filter((val) => val.callback_data == country)[0].text
          : "") +
        "\n \n Amount: " +
        orderData.amount +
        "\n \n Click on Share Detail button to send " +
        paymentOptions[orderData.paymentOption - 1] +
        " details to Buyer",
      {
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: "Share Detail",
                callback_data: ACTIONS.PAYMENT_DETAIL.SHARE + ":" + orderId,
              },
              {
                text: "Chat with Buyer",
                callback_data: ACTIONS.CHAT + ":" + orderId,
              },
              {
                text: "Cancel Order",
                callback_data: ACTIONS.ORDER.CANCEL + ":" + orderId,
              },
            ],
          ],
        },
      }
    );
    exchangeBot.sendMessage(
      chatId,
      "Await Seller to send you " +
        paymentOptions[orderData.paymentOption - 1] +
        " details 😯"
    );
  }
}

export async function sharePaymentDetailsHandler(
  chatId: number,
  orderId: string
) {
  const orderData = await BuyOrder.findOne({ orderId });
  if (orderData) {
    if (orderData.status === "Created" || orderData.status === "Accepted") {
      const paymentOption = paymentOptions[orderData.paymentOption - 1];
      userSteps[chatId] = steps.paymentShare + ":" + orderId;
      return exchangeBot.sendMessage(
        chatId,
        "Please Share the detail about your " +
          paymentOption +
          " (order: #" +
          orderId +
          ")"
      );
    } else {
      exchangeBot.sendMessage(
        chatId,
        "⚠️Sorry, You are not allowed to share the payment detail with current order status"
      );
    }
  }
}

export const buyPaymentOptionFilterHandler = async (
  chatId: number,
  paymentOption: number,
  messageId: number
) => {
  if (paymentOption > 3) {
    // show seller list
    const sellers = await User.find({
      payment_options: { $in: [paymentOption] },
    }).limit(20);
    const count = await User.find({
      payment_options: { $in: [paymentOption] },
    }).countDocuments();
    let buttons: { text: string; callback_data: string }[][] = [];
    sellers.forEach((seller, index) => {
      if (index % 1 == 0) {
        buttons.push([]);
      }
      buttons[buttons.length - 1].push({
        text:
          `${seller.username} ($ ${Number(seller.exAmount || 0).toFixed(2)}) \n Xtra Chrg ${seller.fiatRate || 0}%` +
          "\n " +
          countrylist(seller.countries || []),
        callback_data:
          ACTIONS.BUY.SELLER + ":" + seller.id + ":" + paymentOption,
      });
    });
    let pageButtons: InlineKeyboardButton[][] = [];
    exchangeBot.sendMessage(
      chatId,
      "Please select seller here with their associated Extra Charge, displayed in Percentage. \n",
      {
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [
            ...buttons,
            [
              ...(count > 20
                ? [
                    {
                      text: "Next",
                      callback_data:
                        ACTIONS.BUY.NEXT_SELLER + ":" + paymentOption + ":" + 1,
                    },
                    { text: "Cancel ➡️", callback_data: COMMNADS.START },
                  ]
                : [{ text: "Cancel ➡️", callback_data: COMMNADS.START }]),
            ],
          ],
        },
      }
    );
  } else {
    // show country list
    setCountriesForBuyHandler(chatId, messageId, paymentOption, 0);
  }
};

export const setCountriesForBuyHandler = async (
  chatId: number,
  messageId: number,
  paymentOption: number,
  page: number
) => {
  const pageCountries = countries.filter((country, index) => {
    if (index >= page * 30 && index < (page + 1) * 30) {
      return true;
    } else {
      return false;
    }
  });
  // if (page > 0) {
  //   exchangeBot.deleteMessage(chatId, messageId)
  // }
  const countriesButtons: InlineKeyboardButton[][] = [];
  for (let i = 0; i < pageCountries.length; i++) {
    if (i % 3 === 0) {
      countriesButtons.push([]);
    }
    countriesButtons[countriesButtons.length - 1].push({
      text: pageCountries[i].text,
      callback_data:
        ACTIONS.BUY.SET_COUNTRY +
        ":" +
        pageCountries[i].callback_data +
        ":" +
        paymentOption,
    });
  }
  exchangeBot.editMessageText(
    "🌍 Please choose your country of operation to send payments.",
    {
      chat_id: chatId,
      message_id: messageId,
      reply_markup: {
        inline_keyboard: [
          ...countriesButtons,
          page > 0 && page < 6
            ? [
                {
                  text: "⬅️",
                  callback_data:
                    ACTIONS.BUY.COUNTRY_PAGINATION +
                    ":" +
                    (page - 1) +
                    ":" +
                    paymentOption,
                },
                {
                  text: "➡️",
                  callback_data:
                    ACTIONS.BUY.COUNTRY_PAGINATION +
                    ":" +
                    (page + 1) +
                    ":" +
                    paymentOption,
                },
              ]
            : page == 0
              ? [
                  {
                    text: "➡️",
                    callback_data:
                      ACTIONS.BUY.COUNTRY_PAGINATION +
                      ":" +
                      (page + 1) +
                      ":" +
                      paymentOption,
                  },
                ]
              : [
                  {
                    text: "⬅️",
                    callback_data:
                      ACTIONS.BUY.COUNTRY_PAGINATION +
                      ":" +
                      (page - 1) +
                      ":" +
                      paymentOption,
                  },
                ],
        ],
      },
    }
  );
};

export const setCountryForBuyHandler = async (
  chatId: number,
  paymentOption: number,
  messageId: number,
  page: number,
  countryId?: string
) => {
  const sellers = await User.find(
    countryId
      ? {
          payment_options: { $in: [paymentOption] },
          countries: { $in: [countryId] },
        }
      : {
          payment_options: { $in: [paymentOption] },
        }
  )
    .skip(page * 20)
    .limit(20);
  console.log(
    sellers.length,
    "sellers",
    sellers,
    chatId,
    paymentOption,
    messageId,
    page,
    countryId
  );
  const count = await User.find(
    countryId
      ? {
          payment_options: { $in: [paymentOption] },
          countries: { $in: [countryId] },
        }
      : {
          payment_options: { $in: [paymentOption] },
        }
  ).countDocuments();

  let buttons: { text: string; callback_data: string }[][] = [];
  sellers.forEach((seller, index) => {
    if (index % 1 == 0) {
      buttons.push([]);
    }
    buttons[buttons.length - 1].push({
      text:
        `${seller.username} ($ ${Number(seller.exAmount || 0).toFixed(2)}) \n Xtra Chrg ${seller.fiatRate || 0}%` +
        "\n " +
        countrylist(seller.countries || []),
      callback_data:
        ACTIONS.BUY.SELLER +
        ":" +
        seller.id +
        ":" +
        paymentOption +
        (countryId ? ":" + countryId : ""),
    });
  });

  let pageButtons: InlineKeyboardButton[][] = [];
  if (page == 0) {
    pageButtons.push([
      {
        text: "➡️",
        callback_data:
          ACTIONS.BUY.NEXT_SELLER +
          ":" +
          paymentOption +
          ":" +
          (page + 1) +
          (countryId ? ":" + countryId : ""),
      },
    ]);
  } else if ((page + 1) * 20 === count) {
  } else {
    pageButtons.push([
      {
        text: "⬅️",
        callback_data:
          ACTIONS.BUY.NEXT_SELLER +
          ":" +
          paymentOption +
          ":" +
          (page - 1) +
          (countryId ? ":" + countryId : ""),
      },
      {
        text: "➡️",
        callback_data:
          ACTIONS.BUY.NEXT_SELLER +
          ":" +
          paymentOption +
          ":" +
          (page + 1) +
          (countryId ? ":" + countryId : ""),
      },
    ]);
  }

  exchangeBot.editMessageText(
    "Please select seller here with their associated Extra Charge, displayed in Percentage. \n",
    {
      chat_id: chatId,
      message_id: messageId,
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [...buttons, ...pageButtons],
      },
    }
  );
};
