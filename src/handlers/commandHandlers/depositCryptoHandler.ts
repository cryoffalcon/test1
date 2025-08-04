import { Message } from "node-telegram-bot-api";
import { exchangeBot, userSteps } from "../../bot";
import { steps } from "../../config";

export default async (message: Message) => {
  const chatId = message.chat.id;
  userSteps[chatId] = steps.depositAmount;
  exchangeBot.sendMessage(chatId, "Input amount to deposit");
};
