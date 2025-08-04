import { exchangeBot } from "../bot";
import { ACTIONS, COMMNADS, countries } from "../config";

export async function showSellers(
  sellers: {
    username: string;
    exAmount: number;
    id: number;
    fiatRate: number;
    countries?: string[];
  }[],
  chatId: number
) {
  let buttons: { text: string; callback_data: string }[][] = [];
  sellers.forEach((seller, index) => {
    if (index % 1 == 0) {
      buttons.push([]);
    }
    buttons[buttons.length - 1].push({
      text: `${seller.username} ($ ${Number(seller.exAmount || 0).toFixed(2)}) \n Xtra Chrg ${seller.fiatRate || 0}%` +
      "\n " + countrylist(seller.countries || []),
      callback_data: ACTIONS.BUY.SELLER + ":" + seller.id,
    });
  });
  exchangeBot.sendMessage(chatId, "Please select seller here with their associated Extra Charge, displayed in Percentage. \n", {
    parse_mode: "HTML",
    reply_markup: {
      inline_keyboard: [
        ...buttons,
        [{ text: "Back ➡️", callback_data: COMMNADS.START }],
      ],
    },
  });
}

export const countrylist = (countryCodes?: string[]) => {
  return countryCodes?.map(code => {
    return countries.filter(country => country.callback_data == code)[0].text.split(" ")[0] + " " + code
  }).join(", ")
}
