import { Message } from "node-telegram-bot-api";
import { exchangeBot, usersInfo } from "../../bot";
import { ACTIONS, Channel1_Id, Channel2_Id } from "../../config";
import { findUserByChatId } from "../../controllers/userController";
import { capitalizeFirstLetter } from "../../utils/utils";
import { availablePaymentOptions } from "../../messages/paymentOptions";
import { countrylist } from "../../messages/buyOptions";

export default async (message: Message) => {
  const chatId = message.chat.id;
  console.log("user", message.from)
  const user = await findUserByChatId(chatId);
  if (!message.from?.username || message.from.username === "undefined") {
    return exchangeBot.sendMessage(
      chatId,
      "For registration, Telegram USER ID mandatory, please add user id in your telegram profile and retry the registration."
    );
  }
  let keyboards: Record<string, any>[] = [];
  let registeredData = "";
  if (user) {
    usersInfo[chatId] = { email: user.email, role: user.role };
  } else {
    try {

      const memberDataForChan1 = await exchangeBot.getChatMember(
        Channel1_Id!,
        message.from.id
      );

      const memberDataForChan2 = await exchangeBot.getChatMember(
        Channel2_Id!,
        message.from.id
      );
      console.log('user status', Channel1_Id, Channel2_Id, memberDataForChan1, memberDataForChan2)
      const statusOfChan1 = memberDataForChan1.status;
      const statusOfChan2 = memberDataForChan2.status;
      if (
        !(
          statusOfChan1 === "member" ||
          statusOfChan1 === "administrator" ||
          statusOfChan1 === "creator"
        ) ||
        !(
          statusOfChan2 === "administrator" ||
          statusOfChan2 === "creator" ||
          statusOfChan2 === "member"
        )
      ) {
        return exchangeBot.sendMessage(
          chatId,
          "To use this bot, you must first join the Intellique Telegram group and channel. ",
          {
            parse_mode: "HTML",
            reply_markup: {
              inline_keyboard: [
                [
                  { text: "Join " + Channel1_Id, url: "https://t.me/intellique" }
                ],
                [
                  { text: "Join " + Channel2_Id, url: "https://t.me/intelliqueAnnouncements" }
                ],
              ]
            }
          }
        );
      }
    } catch (e) {
      console.log(e);
      return exchangeBot.sendMessage(
        chatId,
        "To use this bot, you must first join the Intellique Telegram group and channel. ",
        {
          parse_mode: "HTML",
          reply_markup: {
            inline_keyboard: [
              [
                { text: "Join " + Channel1_Id, url: "https://t.me/intellique" }
              ],
              [
                { text: "Join " + Channel2_Id, url: "https://t.me/intelliqueAnnouncements" }
              ],
            ]
          }
        }
      );
    }
  }
  const userInfo = usersInfo[chatId] || {};
  usersInfo[chatId] = userInfo;

  if (userInfo.email) {
    registeredData += "\n Email : " + userInfo.email;
    keyboards.push({ text: "Email", callback_data: ACTIONS.REIGSTER.EMAIL });
  }
  if (userInfo.role) {
    registeredData += "\n Role : " + userInfo.role;
    // keyboards.push({ text: "Email", callback_data: ACTIONS.REIGSTER.EMAIL });
  }
  keyboards.push({ text: "Role", callback_data: ACTIONS.REIGSTER.ROLE });
  if (user) {
    usersInfo[chatId] = { email: user.email!, role: user.role as any };
    return exchangeBot.sendMessage(
      chatId,
      "<b>You have already been registered</b> \n" +
      "Email : " +
      user.email +
      "\n" +
      "Role : " +
      capitalizeFirstLetter(user.role) +
      (user.role === "seller" ? (
        "\n Sellable Amount: " + (user.exAmount || 0) +
        "\n Extra Charge %age: " + (user.fiatRate || 0) +
        "\n \n Your registered Countries: \n" + (countrylist(user.countries || []) || "Not registered") +
        "\n \n Payment Options: \n" + (availablePaymentOptions(user.payment_options || []) || "Not registered")
      ) : "") +
      "\n Change Your information",

      {
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [keyboards as any],
        },
      }
    );
  }

  exchangeBot.sendMessage(
    message.chat.id,
    "<b>For Registration, please click on Role Button</b> \n" + registeredData,
    {
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [keyboards as any],
      },
    }
  );
};
