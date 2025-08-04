import { Message } from "node-telegram-bot-api";
import { exchangeBot } from "../bot";
import { findUserByChatId } from "../controllers/userController";

export let registeredUsers: Record<
  number,
  { email?: string; role?: "seller" | "buyer" }
> = {};
export default async function (message: Message) {
  if (message && message) {
    console.log(message.from?.first_name, "message");
  }
}

export async function getUserRole(chatId: number) {
  if (registeredUsers[chatId] && registeredUsers[chatId].role) {
    return registeredUsers[chatId].role;
  } else {
    const user = await findUserByChatId(chatId);
    if (user) {
      registeredUsers[chatId] = { email: user!.email, role: user!.role };
      return user.role;
    }
    return undefined;
  }
}

export async function isSellerWithMessage(chatId: number) {
  const role = await getUserRole(chatId);
  if (role === "seller") {
    return true;
  } else {
    exchangeBot.sendMessage(chatId, "No Seller is not allowed");
    return false;
  }
}
export async function isSeller(chatId: number) {
  const role = await getUserRole(chatId);
  if (role === "seller") {
    return true;
  } else {
    return false;
  }
}

export async function isBuyer(chatId: number) {
  const role = await getUserRole(chatId);
  if (role === "buyer") {
    return true;
  } else {
    return false;
  }
}

export async function isBuyerWithMessage(chatId: number) {
  if (await isBuyer(chatId)) {
    return true;
  } else {
    exchangeBot.sendMessage(chatId, "No Buyer is not allowed");
    return false;
  }
}

export async function isRegistered(chatId: number) {
  if (await getUserRole(chatId)) {
    return true;
  }
  return false;
}
