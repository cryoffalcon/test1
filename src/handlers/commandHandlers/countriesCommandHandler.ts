import { InlineKeyboardButton } from "node-telegram-bot-api";
import { exchangeBot } from "../../bot";
import { ACTIONS, COMMNADS, countries } from "../../config";
import { findUserByChatId } from "../../controllers/userController";

export const setCountriesHandler = async (chatId: number, messageId: number,  page: number) => {
  const user = findUserByChatId(chatId);
  if (!user) {
    exchangeBot.sendMessage(chatId, "You are not registered as a user!");
    return;
  }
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
      callback_data: ACTIONS.ADD_COUNTRY + ":" + pageCountries[i].callback_data,
    });
  }
  exchangeBot.editMessageText(
    "🌍 Please choose your country of operation to receive payments. You can choose a maximum of 4 countries to operate.", 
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
                  callback_data: COMMNADS.SET_COUNTRIES + " " + (page - 1),
                },
                {
                  text: "➡️",
                  callback_data: COMMNADS.SET_COUNTRIES + " " + (page + 1),
                },
              ]
            : page == 0
              ? [
                  {
                    text: "➡️",
                    callback_data: COMMNADS.SET_COUNTRIES + " " + (page + 1),
                  },
                ]
              : [
                  {
                    text: "⬅️",
                    callback_data: COMMNADS.SET_COUNTRIES + " " + (page - 1),
                  },
                ],
        ],
      },
    }
  );
};
