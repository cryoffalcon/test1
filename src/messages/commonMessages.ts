import { InlineKeyboardButton } from "node-telegram-bot-api";
import { exchangeBot } from "../bot";
import { ACTIONS, COMMNADS, OFFICIAL_SITE } from "../config";
import { logText } from "../utils/utils";
import { isBuyer, isSeller } from "../middleware/commandMiddleware";

export async function showHelperMessage(chatId: number) {
  await exchangeBot.sendMessage(
    chatId,
    "List of available commands:\n",
    // "/register - Register your information \n" +
    // "/setPaymentReceiveOptions - Set the payment options that you can receive by \n" +
    // COMMNADS.FIAT_RATE +
    // " - Set exchange rate from fiat to crypto \n" +
    // "/buyCrypto - Buy USDT Bep20 with this \n",
    {
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: await commandButtons(chatId),
      },
    }
  );
}

export async function showStartWelcomMessage(chatId: number) {
  try {
    await exchangeBot.sendMessage(
      chatId,
      `Welcome to Heaven BOT 🤖 \n\n` +
      `<b>You can: </b> \n \n` +
      `1️⃣ Swap Fiat to USDT and USDT to Fiat (P2P Service) \n` +
      `2️⃣ Play and Earn Shuriken Tokens (Miniapp) \n \n` +
      `To get started, please complete a quick registration. You can read the steps below for guidance \n \n` +
      `1️⃣ Join our community groups (required for both services). \n` +
      `2️⃣ Enter your email and select your role (Buyer or Seller). \n`,
      {
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: await commandButtons(chatId),
        },
      }

    )
    // await exchangeBot.sendMessage(
    //   chatId,
    //   `Welcome to Heaven BOT 🤖 \n\n` +
    //     `Swap Fiat to USDT and vice versa.\n \n` +
    //     `To get started, follow the simple instructions below : \n \n` +
    //     `1. Add your Email Address \n` +
    //     `2. Choose your Role as a BUYER or SELLER of USDT \n \n` +
    //     `If You are a Seller\n \n` +
    //     `1️⃣ Select from the range of receiving Payment Options. \n` +
    //     `2️⃣ Please add extra charges for selling your USDT in percentage % \n` +
    //     `3️⃣ Set the available quantity of USDT For sale \n` +
    //     `4️⃣ Select Country of Operation for you to receive payments in that country. You can select maximum of 4 countries\n \n` +
    //     `If You are a Buyer \n\n` +
    //     `1️⃣ Select the preferred method of fiat payment. \n` +
    //     `2️⃣ Select Country (Where you wish to perform the transaction).\n` +
    //     `3️⃣ Select the Seller of your Choice\n` +
    //     `4️⃣Select the preferred method of fiat payment\n` +
    //     `5️⃣ Set the Order Amount \n` +
    //     `6️⃣ Set your BEP20 reciever wallet address\n` +
    //     `7️⃣ Request the user to Deposit USDT \n` +
    //     `8️⃣ We will confirm the Deposit to you\n` +
    //     `9️⃣ After our confirmation only, process the fiat transaction and inform the seller \n` +
    //     `🔟 Once Seller confirms receipt of FIAT, we will release the deposited USDT to your BEP20 wallet \n\n` +
    //     `Thank You \n`,
    //   // ` You can find necessary commands with /help \n \n`,
    //   {
    //     parse_mode: "HTML",
    //     reply_markup: {
    //       inline_keyboard: await commandButtons(chatId),
    //     },
    //   }
    // );
  } catch (e) {
    logText(e);
  }
}

export async function commandButtons(chatId: number) {
  if (await isSeller(chatId)) {
    return [
      [
        { text: "Profile 👨‍🦳", callback_data: COMMNADS.REGISTER },
        { text: "Set Countries 🌍", callback_data: COMMNADS.SET_COUNTRIES },
      ],
      [
        {
          text: "Payment Receive Options 🏦",
          callback_data: COMMNADS.SET_PAYMENT_RECEIVE_OPTIONS,
        },
        { text: "Set Extra Charge %age 💶", callback_data: COMMNADS.FIAT_RATE },
      ],
      [
        {
          text: "Set available amount 💰",
          callback_data: COMMNADS.SELLABLE_AMOUNT,
        },
        { text: "Dispute Order 🦸‍♂️", callback_data: ACTIONS.DISPUTE },
      ],
      [{ text: "Go to Miniapp", web_app: { url: OFFICIAL_SITE + "miniApp?chatId=" + chatId } }],
    ] as InlineKeyboardButton[][];
  } else if (await isBuyer(chatId)) {
    return [
      [
        { text: "Profile 👨‍🦳", callback_data: COMMNADS.REGISTER },
        {
          text: "Buy Crypto 💰",
          callback_data: COMMNADS.BUY_CRYPTO,
        },
        { text: "Dispute Order 🦸‍♂️", callback_data: ACTIONS.DISPUTE },
      ],
      [
        {
          text: "Go to Miniapp",
          web_app: { url: OFFICIAL_SITE + "miniApp?chatId=" + chatId }
        },
      ],
    ] as InlineKeyboardButton[][];
  }
  return [
    [
      { text: "Register 👨‍🦳", callback_data: COMMNADS.REGISTER },

      // { text: "Command Help ❔", callback_data: COMMNADS.HELP },
    ],
    // [
    //   {
    //     text: "Play",
    //     web_app: {
    //       url: OFFICIAL_SITE + "miniApp?chatId=" + chatId,
    //     },
    //   },
    // ],
  ] as InlineKeyboardButton[][];
}

export function commandButtons2() {
  return [
    [
      {
        text: "Payment Receive Options 🏦",
        callback_data: COMMNADS.SET_PAYMENT_RECEIVE_OPTIONS,
      },
    ],
    [
      { text: "Set Extra Charge %age 💶", callback_data: COMMNADS.FIAT_RATE },
      {
        text: "Set available amount 💰",
        callback_data: COMMNADS.SELLABLE_AMOUNT,
      },
    ],
    [
      {
        text: "Buy Crypto 💰",
        callback_data: COMMNADS.BUY_CRYPTO,
      },
      { text: "Command Help ❔", callback_data: COMMNADS.HELP },
    ],
  ] as InlineKeyboardButton[][];
}
