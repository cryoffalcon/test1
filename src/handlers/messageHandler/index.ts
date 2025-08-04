import { Message } from "node-telegram-bot-api";
import { buyOrders, exchangeBot, userSteps, usersInfo } from "../../bot";
import {
  ACTIONS,
  Channel1_Id,
  COMMNADS,
  countries,
  paymentOptions,
  steps,
} from "../../config";
import * as UserControler from "../../controllers/userController";
import {
  backButton,
  showUserPaymentOptions,
} from "../../messages/paymentOptions";
import { createBuyOrder } from "../../controllers/orderController";
import { isAddress } from "ethers/lib/utils";
import { commandButtons } from "../../messages/commonMessages";
import BuyOrder from "../../models/buyOrders";
import User from "../../models/users";
import { handleChatMessage } from "../ChatHandler";

export default async function (message: Message) {
  const chatId = message.chat.id;
  const step = userSteps[chatId]?.toString().split(":")[0].trim() || null;
  const stepValue = userSteps[chatId]?.toString().split(":")[1]?.trim() || null;

  switch (step) {
    case steps.registerEmail:
      registerEmailChandler(message);
      break;
    case steps.registerPaymentOptions:
      registerPaymentOptionCHandler(message);
      break;
    case steps.buyAmount:
      buyAmountCHandler(message);
      break;
    case steps.buyAddress:
      buyAddressCHandler(message);
      break;
    case steps.fiatRate:
      setFiatRateCHandler(message);
      break;
    case steps.exAmount:
      setExchangeAmountCHandler(message);
      break;
    case steps.paymentShare:
      setOrderPaymentDetail(message, stepValue!);
      break;
    case steps.chat:
      handleChatMessage(chatId, message, stepValue!);
      break;
  }
}

export async function confirmRegisterUser(chatId: number) {
  console.log("confirm request called");
  const user = usersInfo[chatId];
  exchangeBot.sendMessage(
    chatId,
    "Submit this information! \n \n" +
      "Email : " +
      user.email +
      "\n" +
      "Role : " +
      user.role,
    {
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [
          [{ text: "submit", callback_data: ACTIONS.REIGSTER.SUBMIT }],
          [{ text: "cancel", callback_data: ACTIONS.REIGSTER.RESET }],
        ],
      },
    }
  );
}

export async function registerEmailChandler(message: Message) {
  const chatId = message.chat.id;
  const userData = usersInfo[chatId] || {};
  userData.email = message.text;
  usersInfo[chatId] = userData;
  if (usersInfo[chatId].email && usersInfo[chatId].role) {
    await confirmRegisterUser(message.chat.id);
  }
  userSteps[chatId] = steps.empty;
}

export async function registerPaymentOptionCHandler(message: Message) {
  const chatId = message.chat.id;
  const paymentOptions =
    message.text?.split(",").map((value) => Number(value)) || [];
  await UserControler.setPaymentReceiveOptions(chatId, paymentOptions);
  showUserPaymentOptions(chatId, paymentOptions);
  userSteps[chatId] = steps.empty;
}

export async function buyAmountCHandler(message: Message) {
  const chatId = message.chat.id;
  const text = message.text || "";
  const amount = Number(text);
  if (isNaN(amount)) {
    return exchangeBot.sendMessage(
      chatId,
      "Invalid amount \n Input only number again"
    );
  } else {
    userSteps[chatId] = steps.empty;
    buyOrders[chatId] = buyOrders[chatId] || {};
    buyOrders[chatId].amount = amount;
    const order = buyOrders[chatId];
    if (order.amount && order.seller && order.paymentOption) {
      userSteps[chatId] = steps.buyAddress;
      exchangeBot.sendMessage(
        chatId,
        "Please input your BEP20 wallet address to receive"
      );
    } else {
      return exchangeBot.sendMessage(
        chatId,
        "You didn't fill out all necessary data, please start again" +
          COMMNADS.BUY_CRYPTO
      );
    }
  }
}

export async function buyAddressCHandler(message: Message) {
  const text = message.text || "";
  const chatId = message.chat.id;
  const address = text;
  if (isAddress(address)) {
    buyOrders[chatId].address = address;
    createBuyOrder(chatId);
    userSteps[chatId] = steps.empty;
  } else {
    userSteps[chatId] = steps.empty;
    return exchangeBot.sendMessage(
      chatId,
      "<b>Invalid Address</b> \n please input valid address",
      { parse_mode: "HTML" }
    );
  }
}

export async function setFiatRateCHandler(message: Message) {
  const text = message.text || "";
  const chatId = message.chat.id;
  if (isNaN(Number(text))) {
    return exchangeBot.sendMessage(
      chatId,
      "Invalid value! please set as numberic"
    );
  }
  const user = await UserControler.findUserByChatId(chatId);
  if (!user || user.role !== "seller") {
    userSteps[chatId] = steps.empty;
    return exchangeBot.sendMessage(chatId, "This command is just for Sellers");
  }
  exchangeBot.sendMessage(
    chatId,
    "You set Extra charge %age as " +
      text +
      "% \n" +
      "You can set the sellable amount now ",
    {
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "Set Sellable Amount",
              callback_data: COMMNADS.SELLABLE_AMOUNT,
            },
            backButton(),
          ],
        ],
      },
    }
  );
  userSteps[chatId] = steps.empty;
  user.fiatRate = Number(text);
  await user.save();
}

export async function setExchangeAmountCHandler2(message: Message) {
  const chatId = message.chat.id;
  const text = message.text || "";
  if (isNaN(Number(text))) {
    return exchangeBot.sendMessage(
      chatId,
      "Invalid value! please set as numberic"
    );
  } else {
    const user = await UserControler.findUserByChatId(chatId);
    if (!user || user.role !== "seller") {
      userSteps[chatId] = steps.empty;
      return exchangeBot.sendMessage(
        chatId,
        "Only sellers can set this value."
      );
    }
    if (!Number(message.text) || Number(message.text) > 1000000) {
      return exchangeBot.sendMessage(
        chatId,
        "Please input valid your available USDT BEP20 amount in range of 1 to 1,000,000 ."
      );
    }
    user.exAmount = Number(message.text);
    exchangeBot.sendMessage(
      chatId,
      "You set the exchangeable balance as " +
        message.text +
        "\n We will send message if any one want to buy crypto from you",
      {
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: await commandButtons(chatId),
        },
      }
    );
    userSteps[chatId] = steps.empty;
    await user.save();
  }
}
export async function setExchangeAmountCHandler(message: Message) {
  const chatId = message.chat.id;
  const text = message.text || "";
  if (isNaN(Number(text))) {
    return exchangeBot.sendMessage(
      chatId,
      "Invalid value! please set as numberic"
    );
  } else {
    const user = await UserControler.findUserByChatId(chatId);
    if (!user || user.role !== "seller") {
      userSteps[chatId] = steps.empty;
      return exchangeBot.sendMessage(
        chatId,
        "Only sellers can set this value."
      );
    }
    if (!Number(message.text) || Number(message.text) > 1000000) {
      return exchangeBot.sendMessage(
        chatId,
        "Please input valid your available USDT BEP20 amount in range of 1 to 1,000,000 ."
      );
    }
    user.exAmount = Number(message.text);
    exchangeBot.sendMessage(
      chatId,
      "You set the exchangeable balance as " +
        message.text +
        "\n You can set countries of operation for you to receive payment in that country.",
      {
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: "Set Countries",
                callback_data: COMMNADS.SET_COUNTRIES,
              },
              backButton(),
            ],
          ],
        },
      }
    );
    userSteps[chatId] = steps.empty;
    await user.save();
  }
}

export async function setOrderPaymentDetail(message: Message, orderId: string) {
  const orderData = await BuyOrder.findOne({ orderId });
  if (orderData) {
    orderData.paymentDetail = message.text || "";
    await orderData.save();
    const country = orderData.country;
    const seller = await UserControler.findUserByChatId(message.chat.id);
    exchangeBot.sendMessage(
      orderData.buyer,
      "Seller just shared the payment detail for your order" +
        `\n \n <b> Order Detail (#${orderId}) </b>` +
        `\n \n<b> Payment Option </b>: ${paymentOptions[orderData.paymentOption - 1]}` +
        `\n \n<b> Amount </b>: ${orderData.amount}` +
        (country
          ? "\n \n Country: " +
            countries.filter((val) => val.callback_data == country)[0].text
          : "") +
        `\n \n <b> Address:</b> ${orderData.payoutAddress}` +
        `\n \n Buyer agrees to pay extra charge of ${seller?.fiatRate || 0}% by seller` +
        `\n \n <b> ~~~~~Payment Detail~~~~ </b> \n \n` +
        message.text +
        `\n \n <b> ~~~~~~~~~~~~~~~~~~~~~~~ </b>` +
        `\n \n Please note: Exchange rate for your Local currency to USDT is the day's exchange rate from Google.` +
        "\n \n Click on Ask for Deposit button to request seller for depositing USDT, BOT will confirm, once seller successfully deposits USDT. Please DO NOT make FIAT Payment until BOT confirms Deposit of USDT from seller \n \n",
      {
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: "Ask for deposit",
                callback_data: ACTIONS.BUY.ASK_DEPOSIT + ":" + orderId,
              },

              backButton("Back ➡️"),
              // {
              //   text: "Cancel Order",
              //   callback_data: ACTIONS.BUY.ASK_DEPOSIT + ":" + orderId,
              // },
            ],
          ],
        },
      }
    );
    exchangeBot.sendMessage(orderData.seller, "Just shared with your buyer");
  }
}
