import { Message } from "node-telegram-bot-api";
import { exchangeBot, userReferralIds, userSteps } from "../../bot";
import { logText } from "../../utils/utils";
import buyCryptoHandler, {
  buyCryptoHandlerWithPaymentOption,
} from "./buyCryptoHandler";
import registerHandler from "./registerHandler";
import startHandler from "./startHandler";
import setPaymentReceiveOptions, {
  myPaymentOptionsHandler,
} from "./setPaymentReceiveOptions";
import { showHelperMessage } from "../../messages/commonMessages";
import myBalanceHandler from "./myBalanceHandler";
import { COMMNADS, steps } from "../../config";
import { showFiatRateHandler } from "./setFiatRateHandler";
import { setCountriesHandler } from "./countriesCommandHandler";
import { showCountriesHandler } from "../callbackHanders/countryHandler";
import orderStatusHandler from "./orderStatusHandler";
import { handleChatButtonHandler } from "../ChatHandler";

export const handleCommands = async (message: Message, text: string) => {
  try {
    logText(message, "-", text);

    const [command, ...args] = text.replace(/\s+/g, " ").split(" ");
    console.log(message, "message");
    switch (command) {
      case COMMNADS.START:
        if (!userReferralIds[message.chat.id]) {
          userReferralIds[message.chat.id] = Number(args[0]);
        }
        await startHandler(message);
        break;
      case COMMNADS.REGISTER:
        await registerHandler(message);
        break;
      case COMMNADS.SET_PAYMENT_RECEIVE_OPTIONS:
        await setPaymentReceiveOptions(message);
        break;
      // case COMMNADS.DEPOSIT_CRYPTO:
      //   await depositCryptoHandler(message);
      //   break;
      case COMMNADS.BUY_CRYPTO:
        // await buyCryptoHandler(message);
        await buyCryptoHandlerWithPaymentOption(message);
        break;
      case COMMNADS.HELP:
        showHelperMessage(message.chat.id);
        break;
      case COMMNADS.FIAT_RATE:
        showFiatRateHandler(message);
        break;
      case "/myBalance":
        await myBalanceHandler(message);
        break;
      case "/myPaymentOptions":
        await myPaymentOptionsHandler(message);
        break;
      case COMMNADS.SELLABLE_AMOUNT:
        userSteps[message.chat.id] = steps.exAmount;
        exchangeBot.sendMessage(
          message.chat.id,
          "Please input your available USDT BEP20 amount"
        );
        break;
      case COMMNADS.DISPUTE:
        return exchangeBot.sendMessage(
          message?.chat.id!,
          "You can raise details to dispute specific order here  + \n " +
            process.env.OFFICIAL_SITE +
            "user-issue/new?id=" +
            message?.chat.id!
        );
      case COMMNADS.SET_COUNTRIES:
        setCountriesHandler(
          message.chat.id,
          message.message_id,
          Number(args[0] || 0)
        );
        break;
      case COMMNADS.SHOW_COUNTRIES:
        showCountriesHandler(message.chat.id);
        break;
      case COMMNADS.ORDER_STATUS:
        if (!args) {
          return exchangeBot.sendMessage(
            message.chat.id,
            "Please put /order_status command with order id. EX: /order_status [OrderId]"
          );
        }
        await orderStatusHandler(message, args[0]);
        break;
      case COMMNADS.CHAT:
        handleChatButtonHandler(message.chat.id, args[0]);
        break;
      default:
        await exchangeBot.sendMessage(
          message.chat.id,
          "Unknown command. Type /help to see the list of available commands."
        );
    }
  } catch (error) {
    console.error(error);
  }
};
