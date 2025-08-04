import { Message } from "node-telegram-bot-api";
import { findUserByChatId } from "../../controllers/userController";
import { exchangeBot } from "../../bot";

export default async function (message: Message) {
  const user = await findUserByChatId(message.chat.id);
  if (user) {
    exchangeBot.sendMessage(
      message.chat.id,
      "Your Balance is : \n <b>" + user.balance + " </b> USD",
      { parse_mode: "HTML" }
    );
  } else {
    exchangeBot.sendMessage(message.chat.id, "You are not registered yet", {
      parse_mode: "HTML",
    });
  }
}
