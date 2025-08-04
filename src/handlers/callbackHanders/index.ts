import {
  CallbackQuery,
  InlineKeyboardButton,
  KeyboardButton,
} from "node-telegram-bot-api";
import { logText } from "../../utils/utils";
import { ACTIONS, COMMNADS, OFFICIAL_SITE, steps } from "../../config";
import { buyOrders, exchangeBot, userSteps, usersInfo } from "../../bot";
import messageHandler, { confirmRegisterUser } from "../messageHandler";
import { findUserByChatId, registerUser } from "../../controllers/userController";
import registerHandler from "../commandHandlers/registerHandler";
import {
  AcceptOrder,
  BuyOrderConfirmed,
  RejectOrder,
  askDepositOrder,
  buyAskConfirmCallBackHandler,
  buyPaymentOptionCallBackHandler,
  buySellerCallBackHandler,
  cancelOrderHandler,
  depositConfirmOrder,
} from "./buyOrderHanders";
import { handleCommands } from "../commandHandlers";
import {
  askForPaymentDetailsCallBackHandler,
  buyPaymentOptionFilterHandler,
  setCountriesForBuyHandler,
  setCountryForBuyHandler,
  sharePaymentDetailsHandler,
} from "./paymentDetailHandler";
import { text } from "express";
import { addCountry, deleteCountry } from "./countryHandler";
import { handleChatButtonHandler } from "../ChatHandler";

export default async function (callbackQuery: CallbackQuery) {
  try {
    const { data, message, from } = callbackQuery;
    const chatId = message?.chat.id;
    const action = data?.split(":")[0]?.trim() || null;
    const value = data?.split(":")[1]?.trim() || null;

    console.log(action, "action name");
    if (action === ACTIONS.REIGSTER.EMAIL && chatId) {
      userSteps[chatId] = steps.registerEmail;
      exchangeBot.sendMessage(chatId, "Enter your email");
    } else if (action === ACTIONS.REIGSTER.ROLE && chatId) {
      userSteps[chatId] = steps.registerEmail;
      exchangeBot.sendMessage(chatId, "Select Your role", {
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [
            [{ text: "Buyer", callback_data: ACTIONS.ROLE.BUYER }],
            [{ text: "Seller", callback_data: ACTIONS.ROLE.SELLER }],
          ],
        },
      });
    } else if (action === ACTIONS.ROLE.BUYER && chatId) {
      const userData = usersInfo[chatId] || {};
      userData.role = "buyer";
      usersInfo[chatId] = userData;
      callbackQuery.message?.message_id &&
        (await exchangeBot.deleteMessage(
          chatId,
          callbackQuery.message.message_id
        ));
      const keyboard: InlineKeyboardButton[][] = [];
      if (!userData.email) {
        keyboard.push([
          { text: "Set Email", callback_data: ACTIONS.REIGSTER.EMAIL },
        ]);
      }
      await exchangeBot.sendMessage(
        chatId,
        "You selected role is 'Buyer'." +
        (keyboard.length === 1
          ? " Please click on Email Button to provide email address"
          : ""),
        {
          parse_mode: "HTML",
          reply_markup: { inline_keyboard: keyboard },
        }
      );
      if (userData.email && userData.role) {
        confirmRegisterUser(chatId);
        // confirmRegisterUser(chatId);
      }
    } else if (action === ACTIONS.ROLE.SELLER && chatId) {
      const userData = usersInfo[chatId] || {};
      userData.role = "seller";
      const keyboard: InlineKeyboardButton[][] = [];
      if (!userData.email) {
        keyboard.push([
          { text: "Set Email", callback_data: ACTIONS.REIGSTER.EMAIL },
        ]);
      }
      callbackQuery.message?.message_id &&
        exchangeBot.deleteMessage(chatId, callbackQuery.message.message_id);
      exchangeBot.sendMessage(
        chatId,
        "You selected role is 'Seller'. Please click on Email Button to provide email address",
        {
          parse_mode: "HTML",
          reply_markup: { inline_keyboard: keyboard },
        }
      );
      usersInfo[chatId] = userData;
      if (userData.email && userData.role) {
        confirmRegisterUser(chatId);
      }
    } else if (action === ACTIONS.GOTO_SERVICE && chatId) {
      const userData = await findUserByChatId(chatId);
      exchangeBot.sendMessage(
        chatId,
        (userData!.role === "seller"
          ? "Please set the payment options "
          : "Now you can create purchase orders "),
        {
          reply_markup: {
            inline_keyboard: userData!.role === "seller"
              ? [
                [
                  {
                    text: "Set Payment Options",
                    callback_data: COMMNADS.SET_PAYMENT_RECEIVE_OPTIONS,
                  },
                  {
                    text: "Set Countries 🌍",
                    callback_data: COMMNADS.SET_COUNTRIES,
                  },
                  {
                    text: "Set Extra Charge %age 💶",
                    callback_data: COMMNADS.FIAT_RATE,
                  },
                ],
                [
                  {
                    text: "Set available amount 💰",
                    callback_data: COMMNADS.SELLABLE_AMOUNT,
                  },
                  // {
                  //   text: "Command Help ❔",
                  //   callback_data: COMMNADS.HELP,
                  // },
                ],
              ]
              : [
                [
                  {
                    text: "Buy Crypto",
                    callback_data: COMMNADS.BUY_CRYPTO,
                  },
                  {
                    text: "Back",
                    callback_data: COMMNADS.START,
                  },
                ],
              ],
          }
        }
      )
    } else if (action === ACTIONS.REIGSTER.SUBMIT && chatId) {
      callbackQuery.message?.message_id &&
        exchangeBot.deleteMessage(chatId, callbackQuery.message.message_id);
      if (!message.chat.username) {
        return exchangeBot.sendMessage(
          chatId,
          "For registration, Telegram USER ID mandatory, please add user id in your telegram profile and retry the registration."
        );
      }
      registerUser({
        ...usersInfo[chatId!],
        first_name: message.chat.first_name,
        last_name: message.chat.last_name,
        username: message.chat.username,
        chatId,
      } as any)
        .then((res) => {
          exchangeBot.sendMessage(
            chatId,
            "<b>Registration complete! </b> \n \n Choose what you would like to do next:\n" +
            "- Access the P2P Service.\n" +
            "- Access the Miniapp to play and earn Shriken tokens",
            {
              parse_mode: "HTML",
              reply_markup: {
                inline_keyboard:
                  [
                    [
                      {
                        text: "Go to P2P Service",
                        callback_data: ACTIONS.GOTO_SERVICE,
                      }
                    ],
                    [
                      {
                        text: "Go to Miniapp", web_app: { url: OFFICIAL_SITE + "miniApp?chatId=" + chatId }
                      }
                    ],
                  ]
              },
            }
          );
          delete usersInfo[chatId];
        })
        .catch((e) => {
          console.log("some Error", e);
          callbackQuery.message?.message_id &&
            exchangeBot.deleteMessage(chatId, callbackQuery.message.message_id);
          exchangeBot.sendMessage(
            chatId,
            "Something went wrong, please try again later",
            {
              parse_mode: "HTML",
              reply_markup: {
                inline_keyboard: [
                  [{ text: "Register 👨‍🦳", callback_data: COMMNADS.REGISTER }],
                  [{ text: "Back ➡️", callback_data: COMMNADS.START }],
                ],
              },
            }
          );
          delete usersInfo[chatId];
        });
    } else if (action === ACTIONS.REIGSTER.RESET && chatId) {
      delete usersInfo[chatId];
      await exchangeBot.deleteMessage(
        chatId,
        callbackQuery.message?.message_id!
      );
      registerHandler(callbackQuery.message!);
    } else if (action === ACTIONS.BUY.PAYMENT && chatId) {
      buyPaymentOptionCallBackHandler(
        chatId,
        Number(value),
        callbackQuery.message?.message_id!
      );
    } else if (action === ACTIONS.BUY.SELLER && chatId) {
      console.log(value, "seller");
      if (isNaN(value as any)) return;
      buySellerCallBackHandler(callbackQuery);
    } else if (action === ACTIONS.BUY.ASK_CONFIRM && chatId) {
      buyAskConfirmCallBackHandler(chatId, value || "");
    } else if (action === ACTIONS.BUY.CONFIRMED) {
      return BuyOrderConfirmed(value!);
    } else if (action === ACTIONS.BUY.CANCELORDER) {
    } else if (action === ACTIONS.BUY.ASK_DEPOSIT) {
      askDepositOrder(callbackQuery, value!);
    } else if (action === ACTIONS.BUY.DEPOSIT_CONFIRM) {
      depositConfirmOrder(callbackQuery, value!);
    } else if (action === ACTIONS.ORDER.ACCEPT) {
      AcceptOrder(callbackQuery, value!);
    } else if (action === ACTIONS.ORDER.REJECT) {
      RejectOrder(callbackQuery, value!);
    } else if (action === ACTIONS.ADD_COUNTRY) {
      addCountry(chatId!, value!);
    } else if (action === ACTIONS.DELETE_COUNTRY) {
      deleteCountry(chatId!, value!);
    } else if (action === ACTIONS.DISPUTE) {
      return exchangeBot.sendMessage(
        message?.chat.id!,
        "You can raise details to dispute specific order here  + \n " +
        process.env.OFFICIAL_SITE +
        "user-issue/new?id=" +
        chatId
      );
    } else if (action === ACTIONS.BUY.ASK_PAYMENT_DETAIL) {
      askForPaymentDetailsCallBackHandler(chatId!, value!);
    } else if (action === ACTIONS.BUY.FIND_PAYMENT_OPTION) {
      buyPaymentOptionFilterHandler(
        chatId!,
        Number(value),
        callbackQuery.message?.message_id!
      );
    } else if (action === ACTIONS.BUY.COUNTRY_PAGINATION) {
      const paymentOption = callbackQuery.data?.split(":")[2];
      setCountriesForBuyHandler(
        chatId!,
        callbackQuery.message?.message_id!,
        Number(paymentOption),
        Number(value)
      );
    } else if (action === ACTIONS.BUY.SET_COUNTRY) {
      const paymentOption = callbackQuery.data?.split(":")[2];
      setCountryForBuyHandler(
        chatId!,
        Number(paymentOption!),
        message?.message_id!,
        0,
        value!
      );
    } else if (action === ACTIONS.PAYMENT_DETAIL.SHARE) {
      sharePaymentDetailsHandler(chatId!, value!);
    } else if (action === ACTIONS.ORDER.CANCEL) {
      cancelOrderHandler(chatId!, value!);
    } else if (action === ACTIONS.BUY.NEXT_SELLER) {
      const paymentOption = Number(value);
      const page = Number(callbackQuery.data?.split(":")[1]);
      const message_id = callbackQuery.message?.message_id!;
      const countryId = callbackQuery.data?.split(":")[1];
      setCountryForBuyHandler(
        chatId!,
        paymentOption,
        message_id,
        page,
        countryId
      );
    } else if (action === ACTIONS.CHAT) {
      handleChatButtonHandler(chatId!, value!);
    } else if (action === COMMNADS.REGISTER) {
      registerHandler({ ...callbackQuery.message!, from: callbackQuery.from });
    } else {
      const message = callbackQuery.message;
      const text = callbackQuery.data;
      if (message && text) {
        handleCommands(message, text);
      }
    }
  } catch (e) {
    logText(e);
  }
}
