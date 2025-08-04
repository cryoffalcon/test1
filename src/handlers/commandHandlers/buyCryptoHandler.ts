import { Message } from "node-telegram-bot-api";
import { findUserByChatId, getSellers } from "../../controllers/userController";
import { buyOrders, exchangeBot, userSteps } from "../../bot";
import { ACTIONS, COMMNADS, paymentOptions, steps } from "../../config";
import { showSellers } from "../../messages/buyOptions";
import { text } from "express";

export default async (message: Message) => {
  const chatId = message.chat.id;
  const user = await findUserByChatId(chatId);
  buyOrders[chatId] = {};
  if (user?.role !== "buyer") {
    exchangeBot.sendMessage(
      chatId,
      "Sorry, You are not a buyer or registered. This function is available for buyers"
    );
  } else {
    const sellers = await getSellers();
    showSellers((sellers as any) || [], chatId);
  }
};
export const buyCryptoHandlerWithPaymentOption = async (message: Message) => {
  const chatId = message.chat.id;
  const user = await findUserByChatId(chatId);
  buyOrders[chatId] = {};
  if (user?.role !== "buyer") {
    exchangeBot.sendMessage(
      chatId,
      "Sorry, You are not a buyer or registered. This function is available for buyers"
    );
  } else {
    exchangeBot.sendMessage(
      chatId,
      "Please select payment system to send fiat to buy crypto",
      {
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [
            ...paymentOptions.map((paymentOption, index) => {
              return [
                {
                  text: paymentOption,
                  callback_data: ACTIONS.BUY.FIND_PAYMENT_OPTION + ":" + (index + 1),
                },
              ];
            }),
            [
              {
                text: "Back ➡️",
                callback_data: COMMNADS.START,
              },
            ],
          ],
        },
      }
    );
  }
};
