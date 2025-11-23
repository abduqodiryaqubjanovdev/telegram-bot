require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

const bot = new TelegramBot(process.env.TELEGRAM_TOKEN, { polling: true });

// CBU API URL (barcha valyutalar ro'yxati)
const CBU_API = "https://cbu.uz/uz/arkhiv-kursov-valyut/json/";

// Valyuta kursini olish funksiyasi
async function getRate(code) {
  try {
    const res = await axios.get(CBU_API);
    const currency = res.data.find(c => c.Ccy === code);
    if (!currency) return null;
    return parseFloat(currency.Rate.replace(",", "."));
  } catch (err) {
    console.log("API ERROR:", err.message);
    return null;
  }
}

// UZS → USD
async function uzsToUsd(amount) {
  const rate = await getRate("USD");
  if (!rate) return null;
  return amount / rate;
}

// USD → UZS
async function usdToUzs(amount) {
  const rate = await getRate("USD");
  if (!rate) return null;
  return amount * rate;
}

// ======================
//      COMMANDS
// ======================

// /uzstousd 13000
bot.onText(/\/uzstousd (\d+(\.\d+)?)/, async (msg, match) => {
  const amount = parseFloat(match[1]);
  const result = await uzsToUsd(amount);
  if (result === null) {
    bot.sendMessage(msg.chat.id, "Kursni olishda xatolik yuz berdi.");
    return;
  }
  bot.sendMessage(msg.chat.id, `${amount} UZS = ${result.toFixed(2)} USD`);
});

// /usdtouzs 10
bot.onText(/\/usdtouzs (\d+(\.\d+)?)/, async (msg, match) => {
  const amount = parseFloat(match[1]);
  const result = await usdToUzs(amount);
  if (result === null) {
    bot.sendMessage(msg.chat.id, "Kursni olishda xatolik yuz berdi.");
    return;
  }
  bot.sendMessage(msg.chat.id, `${amount} USD = ${result.toFixed(2)} UZS`);
});

// /start komandasi
bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id, `
Salom
  `);
});
