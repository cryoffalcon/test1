import { Message } from "node-telegram-bot-api";
import { showStartWelcomMessage } from "../../messages/commonMessages";

export default async (message: Message) => {
  showStartWelcomMessage(message.chat.id);
};
