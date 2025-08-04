import { InlineKeyboardButton } from "node-telegram-bot-api";
import { exchangeBot, usersInfo } from "../../bot";
import { ACTIONS, countries } from "../../config";
import { findUserByChatId } from "../../controllers/userController";

export const addCountry = async (chatId: number, countryCode: string) => {
  const user = await findUserByChatId(chatId);
  if (user) {
    const _countries = user.countries || [];
    if (user.countries?.length > 3) {
      return exchangeBot.sendMessage(
        chatId,
        "You are not allowed to register over  4 countries" +
          "\n To remove a registered country, click the country button.",
        {
          reply_markup: {
            inline_keyboard: selectedCountries(_countries),
          },
        }
      );
    }
    _countries.push(countryCode);
    user.countries = _countries;
    await user.save();

    exchangeBot.sendMessage(
      chatId,
      "You added new country (" +
        countryCode +
        ")" +
        "\n To remove a registered country, click the country button.",
      {
        reply_markup: {
          inline_keyboard: selectedCountries(_countries),
        },
      }
    );
  }
};

export const selectedCountries = (countryCodes: string[]) => {
  const buttons: InlineKeyboardButton[][] = [];
  for (let i = 0; i < countryCodes.length; i++) {
    if (i % 2 == 0) {
      buttons.push([]);
    }
    buttons[buttons.length - 1].push({
      text: countries.filter((val) => val.callback_data === countryCodes[i])[0]
        .text,
      callback_data: ACTIONS.DELETE_COUNTRY + ":" + countryCodes[i],
    });
  }
  return buttons;
};

export const deleteCountry = async (chatId: number, countryCode: string) => {
  const user = await findUserByChatId(chatId);
  if (user) {
    const _countries = user.countries || [];
    const index = _countries.findIndex((val) => val === countryCode);
    if (index === -1) {
      return exchangeBot.sendMessage(
        chatId,
        "This country has been already removed"
      );
    }

    _countries.splice(index, 1);
    user.countries = _countries;
    await user.save();

    exchangeBot.sendMessage(
      chatId,
      "You deleted country (" +
        countryCode +
        ")" +
        "\n To remove a registered country, click the country button.",
      {
        reply_markup: {
          inline_keyboard: selectedCountries(_countries),
        },
      }
    );
  }
};

export const showCountriesHandler = async (chatId: number) => {
  const user = await findUserByChatId(chatId);
  if (user) {
    const _countries = user.countries || [];
    exchangeBot.sendMessage(
      chatId,
      "\n To remove a registered country, click the country button.",
      {
        reply_markup: {
          inline_keyboard: selectedCountries(_countries),
        },
      }
    );
  }
};
