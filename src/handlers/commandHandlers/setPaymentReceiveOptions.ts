import { Message } from "node-telegram-bot-api";
import { findUserByChatId } from "../../controllers/userController";
import { exchangeBot, userSteps } from "../../bot";
import { paymentOptions, steps } from "../../config";
import {
    showAvailablePaymentOptions,
  showUserPaymentOptions,
} from "../../messages/paymentOptions";

export default async function (message: Message) {
  const chatId = message.chat.id;
  const user = await findUserByChatId(chatId);
  if (user?.role !== "seller") {
    return exchangeBot.sendMessage(chatId, "You are not a seller");
  }
  userSteps[chatId] = steps.registerPaymentOptions;
  return showAvailablePaymentOptions(message.chat.id);
}

export async function myPaymentOptionsHandler(message: Message) {
  const user = await findUserByChatId(message.chat.id);
  if (user?.role == "seller") {
    showUserPaymentOptions(message.chat.id, user.payment_options || []);
  }
}
