import { Message } from "node-telegram-bot-api";
import { exchangeBot, fiatRates, userSteps } from "../../bot";
import { steps } from "../../config";
import { findUserByChatId } from "../../controllers/userController";

export async function showFiatRateHandler(message: Message) {
  const chatId = message.chat.id;
  const user = await findUserByChatId(chatId);
  if (!user || user.role !== "seller") {
    return exchangeBot.sendMessage(chatId, "This command is just for sellers");
  }
  exchangeBot.sendMessage(chatId, "Please set extra charge in percentage % for selling your USDT");
  userSteps[chatId] = steps.fiatRate;
}
