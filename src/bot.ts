// src/bot.ts
import TelegramBot from "node-telegram-bot-api";
import { handleCommands } from "./handlers/commandHandlers";
import { logText } from "./utils/utils";
import callbackHanders from "./handlers/callbackHanders";
import mongoose from "mongoose";
import messageHandler from "./handlers/messageHandler";
import express, { Request, Response, Router } from "express";
import rootRouter from "./router";
import dotenv from "dotenv";
import service from "./services/service";
import { MENU_COMMANDS } from "./config";
dotenv.config();

export let buyOrders: Record<number, Record<string, any>> = {};
export let usersInfo: Record<
  number,
  { email?: string; role?: "seller" | "buyer" }
> = {};
export let userSteps: Record<number, string> = {};
export let fiatRates: Record<number, number> = {};
export let userReferralIds: Record<number, number> = {};

export let paymentDetailsForOrder: Record<string, string> = {};
export const exchangeBot = new TelegramBot(process.env.TG_BOT_TOKEN!, {polling: true});

mongoose.connect(process.env.DB_URL!);
const app = express();
const port = process.env.PORT || 4000;
const router = Router();
app.use(express.json());
router.use("/", rootRouter);

app.post(`/bot/${process.env.TG_BOT_TOKEN}`, (req: Request, res: Response) => {
  // console.log("bot request, ", req.body)
  exchangeBot.processUpdate(req.body);
  res.sendStatus(200);
});

app.use(router);

app.listen(port, async () => {
  console.log(`Server is running at http://localhost:${port}`);

  // Set the webhook URL
  const webhookUrl = `${process.env.OFFICIAL_SITE}bot/${process.env.TG_BOT_TOKEN}`;
  await exchangeBot.setWebHook(webhookUrl);
  console.log(`Webhook set to ${webhookUrl}`);
});

exchangeBot
  .setMyCommands(MENU_COMMANDS)
  .then(() => {
    console.log("Commands have been set successfully!");
  })
  .catch((error) => {
    console.error("Error setting commands:", error);
  });

exchangeBot.on("message", async (message) => {
  try {
    const text = message.text;
    const isPinned = message.pinned_message !== undefined;

    if (isPinned) {
      return;
    }
    if (message.chat.type !== 'private') {
      return;
    }
    if (text && text.startsWith("/")) {
      handleCommands(message, text);
    } else {
      messageHandler(message);
    }
    return;
  } catch (e) {
    logText(e);
  }
});

exchangeBot.on("callback_query", callbackHanders);
