import { ethers } from "ethers";
import User from "../models/users";
import { provider } from "../services/service";
import { logText } from "../utils/utils";
import { countryMultipliers, paymentOptions, referralRewardAmt } from "../config";
import { registerEmailChandler } from "../handlers/messageHandler";
import { registeredUsers } from "../middleware/commandMiddleware";
import Referral from "../models/Referral";
import { userReferralIds } from "../bot";

export const registerUser = async (userData: {
  email: string;
  role: string;
  chatId: number;
  first_name: string;
  last_name: string;
  username?: string;
}) => {
  console.log(userData, 'userdata')
  let user = await findUserByChatId(userData.chatId);
  if (user) {
    user.email = userData.email;
    user.role = userData.role as any;
    user.username = userData.username;
  } else {
    user = new User({
      email: userData.email,
      role: userData.role,
      id: userData.chatId,
      username: userData.username,
      last_name: userData.last_name,
      first_name: userData.first_name,
    });
  }
  
  await user.save();
  const referralData = await Referral.findOne({ referred: userData.chatId });
  if (!referralData && userReferralIds[userData.chatId] != userData.chatId && userReferralIds[userData.chatId]) {
    const referrer = userReferralIds[userData.chatId];
    const referrerData = await User.findOne({ id: referrer });
    if (referrerData) {
      const referral = new Referral({
        referred: userData.chatId,
        referrer: userReferralIds[userData.chatId],
        referredStatus: "active",
        createdAt: Date.now()
      });
      referrerData.referrals = (referrerData.referrals || 0) + 1;
      referrerData.referredEarning += countryMultipliers[referrerData.location] || 1;
      referrerData.point += countryMultipliers[referrerData.location] || 1;
      await referrerData.save();

      await referral.save();

    }
  }
  registeredUsers[userData.chatId] = { email: userData.email, role: userData.role as any }
};

export const findUserByChatId = async (chatId: number) => {
  return await User.findOne({ id: chatId });
};

export const setPaymentReceiveOptions = async (
  chatId: number,
  options: number[]
) => {
  try {
    return await User.updateOne({ id: chatId }, { payment_options: options });
  } catch (e) {
    logText(e);
  }
};

export const getUsersFromPaymentOption = async (paymentOption: number) => {
  try {
    return await User.find({ payment_options: { $in: [paymentOption] } });
  } catch (e) {
    logText(e);
  }
};

export const getSellers = async () => {
  try {
    return await User.find(
      { role: "seller" },
      { username: 1, exAmount: 1, id: 1, fiatRate: 1, countries: 1 }
    );
  } catch (e) {
    logText(e);
  }
};
