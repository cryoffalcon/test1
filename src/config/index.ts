import { BotCommand } from "node-telegram-bot-api";
import dotenv from "dotenv";

dotenv.config();
export const Channel1_Id = process.env.CHANNEL1_ID;
export const Channel2_Id = process.env.CHANNEL2_ID;
export const OFFICIAL_SITE = process.env.OFFICIAL_SITE;

export const ACTIONS = {
  REIGSTER: {
    EMAIL: "action_register_email",
    ROLE: "action_register_role",
    SUBMIT: "action_register_submit",
    RESET: "action_register_reset",
  },
  ROLE: {
    BUYER: "action_register_role_buyer",
    SELLER: "action_register_role_seller",
  },
  USER: {
    UPDATE: {
      EMAIL: "action_update_email",
      ROLE: "action_update_role",
    },
    ADD: {
      PAYMENT: "action_set_payment_options",
    },
  },
  BUY: {
    FIND_PAYMENT_OPTION:"action_buy_find_payment_option",
    PAYMENT: "action_buy_payment",
    SELLER: "action_buy_from_seller",
    ASK_CONFIRM: "action_buy_order_confirm_asking",
    ASK_DEPOSIT: "action_buy_order_deposit_asking",
    CONFIRMED: "action_buy_order_confirmed",
    NOTRECEIVED: "action_buy_order_not_receive",
    CANCELORDER: "action_buy_order_cancel",
    DEPOSIT_CONFIRM: "action_buy_deposit_confirm",
    ASK_PAYMENT_DETAIL: "action_ask_for_payment_detail",
    NEXT_SELLER: "action_buy_seller_next",
    SET_COUNTRY: "action_buy_set_country",
    COUNTRY_PAGINATION: "action_buy_country_pagination"
  },
  ORDER: {
    CANCEL: "action_order_cancel",
    ACCEPT: "action_order_accept",
    REJECT: "action_order_reject",
  },
  PAYMENT_DETAIL: {
    SHARE: "action_payment_detail_share",
  },
  SET_COUNTRIES: "action_set_country",
  ADD_COUNTRY: "action_add_country",
  DELETE_COUNTRY: "action_delete_country",
  DISPUTE: "action_dispute",
  CHAT: "action_order_chat",
  GOTO_SERVICE: "action_go_to_service",
  
};

export const steps = {
  empty: "-1",
  registerEmail: "0",
  registerRole: "1",
  registerPaymentOptions: "2",
  depositAmount: "3",
  depositAddress: "4",
  depositComfirmed: "5",
  buyAmount: "6",
  buyAddress: "7",
  buyPaymentOptions: "8",
  fiatRate: "9",
  exAmount: "10",
  paymentShare: "step_sahre_payment",
  chat: "chat"
};

export const paymentOptions = [
  "Bank Transfer",
  "Cash in Person",
  "Cash Deposit to Bank",
  "PayPal",
  "Revolut",
  "Western Union",
  "Payoneer",
  "Skrill",
  "WeChat Pay",
  "Alipay",
  "Zelle",
  "SEPA (Single Euro Payments Area)",
  "Venmo",
  "MoneyGram",
  "Neteller",
  "Apple Pay",
  "Google Pay",
  "M-Pesa",
  "UPI (Unified Payments Interface)",
  "Wise (formerly TransferWise)",
];

export const COMMNADS = {
  REGISTER: "/register",
  SET_PAYMENT_RECEIVE_OPTIONS: "/set_payment_option",
  // DEPOSIT_CRYPTO: "/depositCrypto",
  BUY_CRYPTO: "/buy_crypto",
  HELP: "/help",
  START: "/start",
  FIAT_RATE: "/set_extra_charge",
  SELLABLE_AMOUNT: "/sell_ex_amount",
  DISPUTE: "/dispute",
  SET_COUNTRIES: "/set_countries",
  SHOW_COUNTRIES: "/my_countries",
  ORDER_STATUS: "/order_status",
  CHAT: "/open_chat",
};

export const MENU_COMMANDS: BotCommand[] = [
  {command: "start", description: "Start the Bot"},
  {command: "help", description: "Get help on how to use the bot"},
  {command: "order_status", description: "Check status of specific order with order id. EX: /order_status [OrderID]"},
  {command: "open_chat", description: "Chat with opposite regarding specific order  EX: /open_chat [OrderID]"},
  {command: "set_rate", description: "Register your email address and choose your role"},
  {command: "set_payment_option", description: "Select  your payment options (Seller)"},
  {command: "set_extra_charge", description: "Set extra charges for selling USDT in Percentage % (Seller)"},
  {command: "sell_ex_amount", description: "Set the available quantity of USDT For sale (Seller)"},
  {command: "buy_crypto", description: "Start Buy Order (Buyer)"},
  {command: "dispute", description: "Raise Your case regarding specific order"},
  {command: "my_countries", description: "Check the countires you registered to get paid"},

] 
// export const MENU_COMMANDS: BotCommand[] = [
//   {command: "start", description: "Start the Bot"},
//   {command: "help", description: "Get help on"},
//   {command: "set_rate", description: "Register y"},
//   // {command: "exAmount", description: "Select  your paymen"},
//   // {command: "setExtraCharge", description: "Set extra c"},
//   // {command: "exAmount", description: "Set the available q"},
//   // {command: "buyCrypto", description: "Start Buy Order "},
//   {command: "dispute", description: "Raise Your case "},

// ] 


export const countries = [
  { text: '🇦🇫 Afghanistan', callback_data: 'AF' },
  { text: '🇦🇱 Albania', callback_data: 'AL' },
  { text: '🇩🇿 Algeria', callback_data: 'DZ' },
  { text: '🇦🇸 American Samoa', callback_data: 'AS' },
  { text: '🇦🇩 Andorra', callback_data: 'AD' },
  { text: '🇦🇴 Angola', callback_data: 'AO' },
  { text: '🇦🇮 Anguilla', callback_data: 'AI' },
  { text: '🇦🇶 Antarctica', callback_data: 'AQ' },
  { text: '🇦🇬 Antigua and Barbuda', callback_data: 'AG' },
  { text: '🇦🇷 Argentina', callback_data: 'AR' },
  { text: '🇦🇲 Armenia', callback_data: 'AM' },
  { text: '🇦🇺 Australia', callback_data: 'AU' },
  { text: '🇦🇹 Austria', callback_data: 'AT' },
  { text: '🇦🇿 Azerbaijan', callback_data: 'AZ' },
  { text: '🇧🇸 Bahamas', callback_data: 'BS' },
  { text: '🇧🇭 Bahrain', callback_data: 'BH' },
  { text: '🇧🇩 Bangladesh', callback_data: 'BD' },
  { text: '🇧🇧 Barbados', callback_data: 'BB' },
  { text: '🇧🇾 Belarus', callback_data: 'BY' },
  { text: '🇧🇪 Belgium', callback_data: 'BE' },
  { text: '🇧🇿 Belize', callback_data: 'BZ' },
  { text: '🇧🇯 Benin', callback_data: 'BJ' },
  { text: '🇧🇲 Bermuda', callback_data: 'BM' },
  { text: '🇧🇹 Bhutan', callback_data: 'BT' },
  { text: '🇧🇴 Bolivia', callback_data: 'BO' },
  { text: '🇧🇦 Bosnia and Herzegovina', callback_data: 'BA' },
  { text: '🇧🇼 Botswana', callback_data: 'BW' },
  { text: '🇧🇷 Brazil', callback_data: 'BR' },
  { text: '🇧🇳 Brunei', callback_data: 'BN' },
  { text: '🇧🇬 Bulgaria', callback_data: 'BG' },
  { text: '🇧🇫 Burkina Faso', callback_data: 'BF' },
  { text: '🇧🇮 Burundi', callback_data: 'BI' },
  { text: '🇨🇻 Cabo Verde', callback_data: 'CV' },
  { text: '🇰🇭 Cambodia', callback_data: 'KH' },
  { text: '🇨🇲 Cameroon', callback_data: 'CM' },
  { text: '🇨🇦 Canada', callback_data: 'CA' },
  { text: '🇰🇾 Cayman Islands', callback_data: 'KY' },
  { text: '🇨🇫 Central African Republic', callback_data: 'CF' },
  { text: '🇹🇩 Chad', callback_data: 'TD' },
  { text: '🇨🇱 Chile', callback_data: 'CL' },
  { text: '🇨🇳 China', callback_data: 'CN' },
  { text: '🇨🇴 Colombia', callback_data: 'CO' },
  { text: '🇰🇲 Comoros', callback_data: 'KM' },
  { text: '🇨🇩 Congo (DRC)', callback_data: 'CD' },
  { text: '🇨🇬 Congo (Republic)', callback_data: 'CG' },
  { text: '🇨🇷 Costa Rica', callback_data: 'CR' },
  { text: '🇭🇷 Croatia', callback_data: 'HR' },
  { text: '🇨🇺 Cuba', callback_data: 'CU' },
  { text: '🇨🇾 Cyprus', callback_data: 'CY' },
  { text: '🇨🇿 Czechia', callback_data: 'CZ' },
  { text: '🇩🇰 Denmark', callback_data: 'DK' },
  { text: '🇩🇯 Djibouti', callback_data: 'DJ' },
  { text: '🇩🇲 Dominica', callback_data: 'DM' },
  { text: '🇩🇴 Dominican Republic', callback_data: 'DO' },
  { text: '🇪🇨 Ecuador', callback_data: 'EC' },
  { text: '🇪🇬 Egypt', callback_data: 'EG' },
  { text: '🇸🇻 El Salvador', callback_data: 'SV' },
  { text: '🇬🇶 Equatorial Guinea', callback_data: 'GQ' },
  { text: '🇪🇷 Eritrea', callback_data: 'ER' },
  { text: '🇪🇪 Estonia', callback_data: 'EE' },
  { text: '🇸🇿 Eswatini', callback_data: 'SZ' },
  { text: '🇪🇹 Ethiopia', callback_data: 'ET' },
  { text: '🇫🇯 Fiji', callback_data: 'FJ' },
  { text: '🇫🇮 Finland', callback_data: 'FI' },
  { text: '🇫🇷 France', callback_data: 'FR' },
  { text: '🇬🇦 Gabon', callback_data: 'GA' },
  { text: '🇬🇲 Gambia', callback_data: 'GM' },
  { text: '🇬🇪 Georgia', callback_data: 'GE' },
  { text: '🇩🇪 Germany', callback_data: 'DE' },
  { text: '🇬🇭 Ghana', callback_data: 'GH' },
  { text: '🇬🇷 Greece', callback_data: 'GR' },
  { text: '🇬🇩 Grenada', callback_data: 'GD' },
  { text: '🇬🇺 Guam', callback_data: 'GU' },
  { text: '🇬🇹 Guatemala', callback_data: 'GT' },
  { text: '🇬🇳 Guinea', callback_data: 'GN' },
  { text: '🇬🇼 Guinea-Bissau', callback_data: 'GW' },
  { text: '🇬🇾 Guyana', callback_data: 'GY' },
  { text: '🇭🇹 Haiti', callback_data: 'HT' },
  { text: '🇭🇳 Honduras', callback_data: 'HN' },
  { text: '🇭🇰 Hong Kong', callback_data: 'HK' },
  { text: '🇭🇺 Hungary', callback_data: 'HU' },
  { text: '🇮🇸 Iceland', callback_data: 'IS' },
  { text: '🇮🇳 India', callback_data: 'IN' },
  { text: '🇮🇩 Indonesia', callback_data: 'ID' },
  { text: '🇮🇷 Iran', callback_data: 'IR' },
  { text: '🇮🇶 Iraq', callback_data: 'IQ' },
  { text: '🇮🇪 Ireland', callback_data: 'IE' },
  { text: '🇮🇱 Israel', callback_data: 'IL' },
  { text: '🇮🇹 Italy', callback_data: 'IT' },
  { text: '🇯🇲 Jamaica', callback_data: 'JM' },
  { text: '🇯🇵 Japan', callback_data: 'JP' },
  { text: '🇯🇴 Jordan', callback_data: 'JO' },
  { text: '🇰🇿 Kazakhstan', callback_data: 'KZ' },
  { text: '🇰🇪 Kenya', callback_data: 'KE' },
  { text: '🇰🇮 Kiribati', callback_data: 'KI' },
  { text: '🇰🇼 Kuwait', callback_data: 'KW' },
  { text: '🇰🇬 Kyrgyzstan', callback_data: 'KG' },
  { text: '🇱🇦 Laos', callback_data: 'LA' },
  { text: '🇱🇻 Latvia', callback_data: 'LV' },
  { text: '🇱🇧 Lebanon', callback_data: 'LB' },
  { text: '🇱🇸 Lesotho', callback_data: 'LS' },
  { text: '🇱🇷 Liberia', callback_data: 'LR' },
  { text: '🇱🇾 Libya', callback_data: 'LY' },
  { text: '🇱🇮 Liechtenstein', callback_data: 'LI' },
  { text: '🇱🇹 Lithuania', callback_data: 'LT' },
  { text: '🇱🇺 Luxembourg', callback_data: 'LU' },
  { text: '🇲🇴 Macau', callback_data: 'MO' },
  { text: '🇲🇰 North Macedonia', callback_data: 'MK' },
  { text: '🇲🇬 Madagascar', callback_data: 'MG' },
  { text: '🇲🇼 Malawi', callback_data: 'MW' },
  { text: '🇲🇾 Malaysia', callback_data: 'MY' },
  { text: '🇲🇻 Maldives', callback_data: 'MV' },
  { text: '🇲🇱 Mali', callback_data: 'ML' },
  { text: '🇲🇹 Malta', callback_data: 'MT' },
  { text: '🇲🇭 Marshall Islands', callback_data: 'MH' },
  { text: '🇲🇷 Mauritania', callback_data: 'MR' },
  { text: '🇲🇺 Mauritius', callback_data: 'MU' },
  { text: '🇲🇽 Mexico', callback_data: 'MX' },
  { text: '🇫🇲 Micronesia', callback_data: 'FM' },
  { text: '🇲🇩 Moldova', callback_data: 'MD' },
  { text: '🇲🇨 Monaco', callback_data: 'MC' },
  { text: '🇲🇳 Mongolia', callback_data: 'MN' },
  { text: '🇲🇪 Montenegro', callback_data: 'ME' },
  { text: '🇲🇦 Morocco', callback_data: 'MA' },
  { text: '🇲🇿 Mozambique', callback_data: 'MZ' },
  { text: '🇲🇲 Myanmar', callback_data: 'MM' },
  { text: '🇳🇦 Namibia', callback_data: 'NA' },
  { text: '🇳🇷 Nauru', callback_data: 'NR' },
  { text: '🇳🇵 Nepal', callback_data: 'NP' },
  { text: '🇳🇱 Netherlands', callback_data: 'NL' },
  { text: '🇳🇿 New Zealand', callback_data: 'NZ' },
  { text: '🇳🇮 Nicaragua', callback_data: 'NI' },
  { text: '🇳🇪 Niger', callback_data: 'NE' },
  { text: '🇳🇬 Nigeria', callback_data: 'NG' },
  { text: '🇰🇵 North Korea', callback_data: 'KP' },
  { text: '🇳🇴 Norway', callback_data: 'NO' },
  { text: '🇴🇲 Oman', callback_data: 'OM' },
  { text: '🇵🇰 Pakistan', callback_data: 'PK' },
  { text: '🇵🇼 Palau', callback_data: 'PW' },
  { text: '🇵🇸 Palestine', callback_data: 'PS' },
  { text: '🇵🇦 Panama', callback_data: 'PA' },
  { text: '🇵🇬 Papua New Guinea', callback_data: 'PG' },
  { text: '🇵🇾 Paraguay', callback_data: 'PY' },
  { text: '🇵🇪 Peru', callback_data: 'PE' },
  { text: '🇵🇭 Philippines', callback_data: 'PH' },
  { text: '🇵🇱 Poland', callback_data: 'PL' },
  { text: '🇵🇹 Portugal', callback_data: 'PT' },
  { text: '🇶🇦 Qatar', callback_data: 'QA' },
  { text: '🇷🇴 Romania', callback_data: 'RO' },
  { text: '🇷🇺 Russia', callback_data: 'RU' },
  { text: '🇷🇼 Rwanda', callback_data: 'RW' },
  { text: '🇰🇳 Saint Kitts and Nevis', callback_data: 'KN' },
  { text: '🇱🇨 Saint Lucia', callback_data: 'LC' },
  { text: '🇻🇨 Saint Vincent and the Grenadines', callback_data: 'VC' },
  { text: '🇼🇸 Samoa', callback_data: 'WS' },
  { text: '🇸🇲 San Marino', callback_data: 'SM' },
  { text: '🇸🇹 São Tomé and Príncipe', callback_data: 'ST' },
  { text: '🇸🇦 Saudi Arabia', callback_data: 'SA' },
  { text: '🇸🇳 Senegal', callback_data: 'SN' },
  { text: '🇷🇸 Serbia', callback_data: 'RS' },
  { text: '🇸🇨 Seychelles', callback_data: 'SC' },
  { text: '🇸🇱 Sierra Leone', callback_data: 'SL' },
  { text: '🇸🇬 Singapore', callback_data: 'SG' },
  { text: '🇸🇰 Slovakia', callback_data: 'SK' },
  { text: '🇸🇮 Slovenia', callback_data: 'SI' },
  { text: '🇸🇧 Solomon Islands', callback_data: 'SB' },
  { text: '🇸🇴 Somalia', callback_data: 'SO' },
  { text: '🇿🇦 South Africa', callback_data: 'ZA' },
  { text: '🇰🇷 South Korea', callback_data: 'KR' },
  { text: '🇸🇸 South Sudan', callback_data: 'SS' },
  { text: '🇪🇸 Spain', callback_data: 'ES' },
  { text: '🇱🇰 Sri Lanka', callback_data: 'LK' },
  { text: '🇸🇩 Sudan', callback_data: 'SD' },
  { text: '🇸🇷 Suriname', callback_data: 'SR' },
  { text: '🇸🇪 Sweden', callback_data: 'SE' },
  { text: '🇨🇭 Switzerland', callback_data: 'CH' },
  { text: '🇸🇾 Syria', callback_data: 'SY' },
  { text: '🇹🇼 Taiwan', callback_data: 'TW' },
  { text: '🇹🇯 Tajikistan', callback_data: 'TJ' },
  { text: '🇹🇿 Tanzania', callback_data: 'TZ' },
  { text: '🇹🇭 Thailand', callback_data: 'TH' },
  { text: '🇹🇱 Timor-Leste', callback_data: 'TL' },
  { text: '🇹🇬 Togo', callback_data: 'TG' },
  { text: '🇹🇴 Tonga', callback_data: 'TO' },
  { text: '🇹🇹 Trinidad and Tobago', callback_data: 'TT' },
  { text: '🇹🇳 Tunisia', callback_data: 'TN' },
  { text: '🇹🇷 Turkey', callback_data: 'TR' },
  { text: '🇹🇲 Turkmenistan', callback_data: 'TM' },
  { text: '🇹🇻 Tuvalu', callback_data: 'TV' },
  { text: '🇺🇬 Uganda', callback_data: 'UG' },
  { text: '🇺🇦 Ukraine', callback_data: 'UA' },
  { text: '🇦🇪 United Arab Emirates', callback_data: 'AE' },
  { text: '🇬🇧 United Kingdom', callback_data: 'GB' },
  { text: '🇺🇸 United States', callback_data: 'US' },
  { text: '🇺🇾 Uruguay', callback_data: 'UY' },
  { text: '🇺🇿 Uzbekistan', callback_data: 'UZ' },
  { text: '🇻🇺 Vanuatu', callback_data: 'VU' },
  { text: '🇻🇪 Venezuela', callback_data: 'VE' },
  { text: '🇻🇳 Vietnam', callback_data: 'VN' },
  { text: '🇾🇪 Yemen', callback_data: 'YE' },
  { text: '🇿🇲 Zambia', callback_data: 'ZM' },
  { text: '🇿🇼 Zimbabwe', callback_data: 'ZW' }
];

export const referralRewardAmt = 1000_000;

export const countryMultipliers: Record<string, number> = {
  "AO": 0.54, // Angola
  "ID": 0.55, // Indonesia
  "VN": 0.56, // Vietnam
  "TH": 0.57, // Thailand
  "EG": 0.57, // Egypt
  "SA": 0.58, // Saudi Arabia
  "MA": 0.59, // Morocco
  "MW": 0.59, // Malawi
  "BJ": 0.59, // Benin
  "CG": 0.59, // Republic of the Congo
  "GA": 0.59, // Gabon
  "LS": 0.59, // Lesotho
  "GQ": 0.59, // Equatorial Guinea
  "BH": 0.59, // Bahrain
  "EE": 0.59, // Estonia
  "RE": 0.59, // Reunion
  "SB": 0.59, // Solomon Islands
  "LU": 0.59, // Luxembourg
  "ME": 0.59, // Montenegro
  "EH": 0.59, // Western Sahara
  "BS": 0.59, // Bahamas
  "VU": 0.59, // Vanuatu
  "PF": 0.59, // French Polynesia
  "CW": 0.59, // Curacao
  "LC": 0.59, // Saint Lucia
  "AD": 0.59, // Andorra
  "FO": 0.59, // Faroe Islands
  "AS": 0.59, // American Samoa
  "GI": 0.59, // Gibraltar
  "CD": 0.60, // DR Congo
  "SZ": 0.61, // Eswatini
  "AG": 0.61, // Antigua and Barbuda
  "DM": 0.61, // Dominica
  "KN": 0.61, // Saint Kitts and Nevis
  "TC": 0.61, // Turks and Caicos Islands
  "MP": 0.61, // Northern Mariana Islands
  "PH": 0.62, // Philippines
  "MG": 0.63, // Madagascar
  "SX": 0.63, // Sint Maarten
  "KH": 0.63, // Cambodia
  "CL": 0.64, // Chile
  "PK": 0.65, // Pakistan
  "TW": 0.65, // Taiwan
  "AZ": 0.65, // Azerbaijan
  "SK": 0.67, // Slovakia
  "TL": 0.67, // Timor-Leste
  "IN": 0.68, // India
  "BD": 0.68, // Bangladesh
  "IQ": 0.68, // Iraq
  "BO": 0.68, // Bolivia
  "AL": 0.69, // Albania
  "AR": 0.69, // Argentina
  "SN": 0.70, // Senegal
  "BN": 0.70, // Brunei
  "IT": 0.72, // Italy
  "HU": 0.73, // Hungary
  "UZ": 0.74, // Uzbekistan
  "CN": 0.75, // China
  "BF": 0.75, // Burkina Faso
  "GN": 0.75, // Guinea
  "TN": 0.75, // Tunisia
  "TM": 0.75, // Turkmenistan
  "CF": 0.75, // Central African Republic
  "DJ": 0.75, // Djibouti
  "FJ": 0.75, // Fiji
  "KY": 0.75, // Cayman Islands
  "LI": 0.75, // Liechtenstein
  "ET": 0.75, // Ethiopia
  "RW": 0.77, // Rwanda
  "YE": 0.78, // Yemen
  "QA": 0.78, // Qatar
  "GT": 0.79, // Guatemala
  "RS": 0.80, // Serbia
  "MM": 0.81, // Myanmar
  "KG": 0.81, // Kyrgyzstan
  "PE": 0.81, // Peru
  "SO": 0.81, // Somalia
  "BA": 0.81, // Bosnia and Herzegovina
  "MO": 0.81, // Macau
  "UA": 0.82, // Ukraine
  "MK": 0.82, // North Macedonia
  "NC": 0.83, // New Caledonia
  "VC": 0.83, // Saint Vincent and the Grenadines
  "MY": 0.85, // Malaysia
  "RU": 0.86, // Russia
  "JO": 0.88, // Jordan
  "CV": 0.88, // Cape Verde
  "SM": 0.88, // San Marino
  "EC": 0.88, // Ecuador
  "TJ": 0.92, // Tajikistan
  "PM": 0.92, // Saint Pierre and Miquelon
  "LB": 0.93, // Lebanon
  "PA": 0.93, // Panama
  "SC": 0.94, // Seychelles
  "KZ": 0.94, // Kazakhstan
  "CM": 0.95, // Cameroon
  "RO": 0.96, // Romania
  "HR": 0.96, // Croatia
  "TG": 0.97, // Togo
  "GH": 0.98, // Ghana
  "NI": 0.98, // Nicaragua
  "TZ": 0.99, // Tanzania
  "BI": 1.00, // Burundi
  "LR": 1.00, // Liberia
  "NA": 1.00, // Namibia
  "GW": 1.00, // Guinea-Bissau
  "GP": 1.00, // Guadeloupe
  "BB": 1.00, // Barbados
  "MV": 1.00, // Maldives
  "NP": 1.04, // Nepal
  "GM": 1.04, // Gambia
  "UG": 1.06, // Uganda
  "CI": 1.06, // Ivory Coast
  "PG": 1.07, // Papua New Guinea
  "GU": 1.10, // Guam
  "TT": 1.10, // Trinidad and Tobago
  "PY": 1.12, // Paraguay
  "PS": 1.13, // Palestine
  "DZ": 1.14, // Algeria
  "CR": 1.16, // Costa Rica
  "DO": 1.17, // Dominican Republic
  "NG": 1.22, // Nigeria
  "ZW": 1.25, // Zimbabwe
  "HT": 1.25, // Haiti
  "KM": 1.25, // Comoros
  "BZ": 1.25, // Belize
  "YT": 1.25, // Mayotte
  "SV": 1.26, // El Salvador
  "TR": 1.27, // Turkey
  "AF": 1.28, // Afghanistan
  "UY": 1.29, // Uruguay
  "VI": 1.32, // United States Virgin Islands
  "BY": 1.33, // Belarus
  "HN": 1.33, // Honduras
  "GE": 1.37, // Georgia
  "SL": 1.38, // Sierra Leone
  "VE": 1.44, // Venezuela
  "OM": 1.45, // Oman
  "MR": 1.45, // Mauritania
  "MD": 1.45, // Moldova
  "AM": 1.48, // Armenia
  "LK": 1.52, // Sri Lanka
  "GD": 1.56, // Grenada
  "IS": 1.58, // Iceland
  "GY": 1.63, // Guyana
  "FR": 1.63, // France
  "LY": 1.67, // Libya
  "JM": 1.74, // Jamaica
  "LA": 1.77, // Laos
  "MT": 1.84, // Malta
  "MN": 1.96, // Mongolia
  "NE": 2.00, // Niger
  "GR": 2.06, // Greece
  "BT": 2.08, // Bhutan
  "KW": 2.14, // Kuwait
  "LV": 2.15, // Latvia
  "BR": 2.16, // Brazil
  "MZ": 2.20, // Mozambique
  "BG": 2.21, // Bulgaria
  "LT": 2.22, // Lithuania
  "SR": 2.26, // Suriname
  "MU": 2.26, // Mauritius
  "CY": 2.33, // Cyprus
  "CO": 2.39, // Colombia
  "PL": 2.42, // Poland
  "PR": 2.51, // Puerto Rico
  "AE": 2.53, // United Arab Emirates
  "SI": 2.57, // Slovenia
  "ML": 2.60, // Mali
  "BW": 2.72, // Botswana
  "KR": 2.72, // South Korea
  "MX": 2.88, // Mexico
  "CZ": 2.93, // Czech Republic
  "ZA": 3.00, // South Africa
  "PT": 3.08, // Portugal
  "JP": 3.13, // Japan
  "FI": 3.32, // Finland
  "ZM": 3.75, // Zambia
  "SE": 3.84, // Sweden
  "IL": 4.02, // Israel
  "ES": 4.06, // Spain
  "BE": 4.36, // Belgium
  "AT": 4.72, // Austria
  "HK": 4.81, // Hong Kong
  "DK": 4.87, // Denmark
  "SG": 4.94, // Singapore
  "NL": 4.94, // Netherlands
  "IE": 5.05, // Ireland
  "DE": 5.20, // Germany
  "NO": 5.54, // Norway
  "GB": 5.90, // United Kingdom
  "CH": 6.28, // Switzerland
  "NZ": 7.54, // New Zealand
  "CA": 7.79, // Canada
  "US": 8.69, // United States
  "AU": 9.55  // Australia
};