import { InlineKeyboardButton } from "node-telegram-bot-api";
import { exchangeBot } from "../bot";
import { ACTIONS, COMMNADS, paymentOptions } from "../config";
import { logText } from "../utils/utils";

export async function showUserPaymentOptions(
  chatId: number,
  payment_options: number[]
) {
  exchangeBot.sendMessage(
    chatId,
    "<b>🤑Your payment options available 🤑</b> \n" +
      availablePaymentOptions(payment_options) +
      "\n",
    {
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "Set Extra Charge %age 💶",
              callback_data: COMMNADS.FIAT_RATE,
            },
            backButton(),
          ],
        ],
      },
    }
  );
}

export function availablePaymentOptions(payment_options: number[]) {
  return payment_options
    .map((val) => {
      return "✅ <strong>" + paymentOptions[val - 1] + "</strong>\n";
    })
    .join("");
}

export async function showAvailablePaymentOptions(chatId: number) {
  try {
    exchangeBot.sendMessage(
      chatId,
      "<b>💶20 payment options available.💶</b> \n 👉You can select multiple options by specifying their numbers, separated by commas. \n \n" +
        paymentList(),
      {
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [[backButton("Back ➡️")]],
        },
      }
    );
  } catch (e) {
    logText(e);
  }
}

export async function showAvailablePaymentOptionsButton(
  chatId: number,
  receiveOptions: number[],
  messageId: number
) {
  try {
    exchangeBot.editMessageText(
      "<b>💶Payment options available.💶</b> \n 👉You can select a option. \n \n",
      {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [
            ...paymentButtonList(receiveOptions),
            [backButton("Back ➡️")],
          ],
        },
      }
    );
  } catch (e) {
    logText(e);
  }
}

function paymentList() {
  return paymentOptions
    .map((value, index) => {
      return index + 1 + ". " + value + "\n";
    })
    .join("");
}

function paymentButtonList(receiveOptions: number[]) {
  const buttons: { text: string; callback_data: string }[][] = [];
  receiveOptions.map((value, index) => {
    if (index % 2 == 0) {
      buttons.push([]);
    }
    buttons[buttons.length - 1].push({
      text: paymentOptions[value - 1] || "undefined",
      callback_data: ACTIONS.BUY.PAYMENT + ":" + value,
    });

    return;
  });
  return buttons;
}

export function backButton(text?: string) {
  return {
    text: text || "Back ➡️",
    callback_data: COMMNADS.START,
  } as InlineKeyboardButton;
}
