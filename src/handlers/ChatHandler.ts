import { Message } from "node-telegram-bot-api";
import { exchangeBot, userSteps } from "../bot";
import { ACTIONS, steps } from "../config";
import BuyOrder from "../models/buyOrders";
import * as fs from "fs";
import * as path from "path";
import dotenv from "dotenv";
import axios from "axios";
import ChatHisotry from "../models/chatHistory";
dotenv.config();
export const handleChatButtonHandler = async (
  chatId: number,
  orderId: string
) => {
  const order = await BuyOrder.findOne({ orderId: orderId });
  if (order) {
    if (order.seller !== chatId && order.buyer !== chatId) {
      return await exchangeBot.sendMessage(
        chatId,
        "Sorry, this order does not exist."
      );
    }
    if (
      order.status === "Completed"
    ) {
      return exchangeBot.sendMessage(
        chatId,
        "Sorry, this order has already been " +
          order.status.toLowerCase() +
          ". You are restricted to open chat with this order."
      );
    }
    userSteps[chatId] = steps.chat + ":" + orderId;
    exchangeBot.sendMessage(
      chatId,
      "Please put a message or photo to send to " +
        (order?.seller === chatId ? "Buyer" : "Seller") +
        ". This message is restricted to 140 characters."
    );
  } else {
    return exchangeBot.sendMessage(chatId, "Sorry, this order does not exist.");
  }
};

export const handleChatMessage = async (
  chatId: number,
  message: Message,
  orderId: string
) => {
  const order = await BuyOrder.findOne({ orderId: orderId });
  userSteps[chatId] = steps.empty;
  if (order) {
    if (message.photo) {
      if (message.caption && message.caption.length > 140) {
        return exchangeBot.sendMessage(
          chatId,
          "You can send a photo with a caption of up to 140 characters."
        );
      }
      const photos = message.photo;
      const uploadFolder = "./uploads"; // Folder to save images locally
      if (!fs.existsSync(uploadFolder)) {
        fs.mkdirSync(uploadFolder);
      }
      const file = await exchangeBot.getFile(
        message.photo[message.photo.length - 1].file_id
      );
      const fileUrl = `https://api.telegram.org/file/bot${process.env.TG_BOT_TOKEN}/${file.file_path}`;
      const filePath = path.join(
        uploadFolder,
        path.basename(Date.now() + file.file_path!)
      );
      console.log(filePath, "filePath");

      // Download and save the image locally
      const response = await axios({
        url: fileUrl,
        method: "GET",
        responseType: "stream",
      });

      // Save the image to the uploads folder
      const writer = fs.createWriteStream(filePath);
      response.data.pipe(writer);

      // Wait for the file to finish saving
      writer.on("finish", () => {
        console.log(`Image saved to ${filePath}`);

        // Send a confirmation message to the sender
        exchangeBot.sendMessage(
          chatId,
          "Photo received and saved. Forwarding now..."
        );

        // Forward the saved image to the target user
      });

      writer.on("error", (error) => {
        console.error("Error saving the image:", error);
      });
      exchangeBot.sendPhoto(
        chatId === order.seller ? order.buyer : order.seller,
        photos[photos.length - 1].file_id,
        {
          caption:
            "✉️ Forward Message from " +
            (chatId === order.seller ? "Seller" : "Buyer") +
            "(order: #" +
            order.orderId +
            ")</b>" +
            "\n\n ~~~~~~~~~~ 📝 Message ~~~~~~~~~" +
            "\n\n" +
            message.caption || "" +
            "\n\n ~~~~~~~~~~~~~~~~~~~~~~~~~~~",
          reply_markup: {
            inline_keyboard: [
              [{ text: "Reply", callback_data: ACTIONS.CHAT + ":" + orderId }],
            ],
          },
        }
      );
      const chatHistory = new ChatHisotry({
        chatId: chatId,
        time: Date.now(),
        caption: message.caption,
        file: filePath,
        role: chatId === order.seller ? "seller" : "buyer",
        orderId: orderId,
        to: chatId === order.seller ? order.buyer : order.seller,
      });
      chatHistory.save();
    } else if (message.text) {
      if (message.text?.length > 140) {
        return exchangeBot.sendMessage(
          chatId,
          "You can send messages of up to 140 characters."
        );
      }
      const chatHistory = new ChatHisotry({
        chatId: chatId,
        message: message.text,
        time: Date.now(),
        role: chatId === order.seller ? "seller" : "buyer",
        orderId: orderId,
        to: chatId === order.seller ? order.buyer : order.seller,
      });
      chatHistory.save();
      exchangeBot.sendMessage(chatId, "Your message forwarded");
      exchangeBot.sendMessage(
        chatId === order.seller ? order.buyer : order.seller,
        "<b> ✉️ Forward Message from " +
          (chatId === order.seller ? "Seller" : "Buyer") +
          "(order: #" +
          order.orderId +
          ")</b>" +
          "\n\n ~~~~~~~~~~ 📝 Message ~~~~~~~~~" +
          "\n\n" +
          message.text +
          "\n\n ~~~~~~~~~~~~~~~~~~~~~~~~~~~",
        {
          parse_mode: "HTML",
          reply_markup: {
            inline_keyboard: [
              [{ text: "Reply", callback_data: ACTIONS.CHAT + ":" + orderId }],
            ],
          },
        }
      );
    }
  }
};
