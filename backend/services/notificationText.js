// Push notification texts. The server writes them (the phone shows exactly what it gets), so
// they follow the language each device saved in notification_settings.locale.
const LOCALES = { pl: "pl-PL", en: "en-GB" };
const SUPPORTED_LANGUAGES = Object.keys(LOCALES);

const pickLanguage = (language) => (SUPPORTED_LANGUAGES.includes(language) ? language : "pl");

// Picks one of { one, few, many, other } for the count, like the frontend's t() plurals
function plural(language, count, forms) {
  const rule = new Intl.PluralRules(LOCALES[language]).select(count);
  return (forms[rule] ?? forms.other).replace("{count}", count);
}

function formatMoney(language, amount, currency) {
  try {
    return new Intl.NumberFormat(LOCALES[language], { style: "currency", currency }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

function whenText(language, daysLeft) {
  if (language === "en") {
    if (daysLeft <= 0) return "today";
    if (daysLeft === 1) return "tomorrow";
    return `in ${daysLeft} days`;
  }
  if (daysLeft <= 0) return "dziś";
  if (daysLeft === 1) return "jutro";
  return `za ${daysLeft} dni`;
}

// "Lista "Biedronka"" / "Dodano 3 nowe produkty"
function listChangedText(languageInput, { listName, pending }) {
  const language = pickLanguage(languageInput);

  if (language === "en") {
    return {
      title: `List "${listName}"`,
      body: plural("en", pending, { one: "{count} new item added", other: "{count} new items added" }),
    };
  }

  return {
    title: `Lista "${listName}"`,
    body: plural("pl", pending, {
      one: "Dodano {count} nowy produkt",
      few: "Dodano {count} nowe produkty",
      many: "Dodano {count} nowych produktów",
      other: "Dodano {count} nowego produktu",
    }),
  };
}

// "2 kupony na 3,50 zł wygasają w ciągu 7 dni. Najbliższy: Lidl, jutro."
// summary = { count, total, currency, windowDays, nearestShop, nearestDaysLeft }
function depositReminderText(languageInput, summary) {
  const language = pickLanguage(languageInput);
  const { count, total, currency, windowDays, nearestShop, nearestDaysLeft } = summary;
  const money = formatMoney(language, total, currency);
  const when = whenText(language, nearestDaysLeft);

  // One voucher: no count, no "next one" - just which one and when
  if (count === 1) {
    const shop = nearestShop ? ` (${nearestShop})` : "";
    return language === "en"
      ? { title: "Deposit voucher expiring soon", body: `A voucher worth ${money}${shop} expires ${when}.` }
      : { title: "Kupon kaucyjny niedługo wygaśnie", body: `Kupon na ${money}${shop} wygasa ${when}.` };
  }

  if (language === "en") {
    const vouchers = plural("en", count, { one: "{count} voucher", other: "{count} vouchers" });
    const verb = count === 1 ? "expires" : "expire";
    const next = nearestShop ? `Next: ${nearestShop}, ${when}.` : `The next one expires ${when}.`;
    return {
      title: "Deposit vouchers expiring soon",
      body: `${vouchers} worth ${money} ${verb} within ${windowDays} days. ${next}`,
    };
  }

  const vouchers = plural("pl", count, {
    one: "{count} kupon",
    few: "{count} kupony",
    many: "{count} kuponów",
    other: "{count} kuponu",
  });
  const verb = plural("pl", count, { one: "wygasa", few: "wygasają", many: "wygasa", other: "wygasa" });
  const next = nearestShop ? `Najbliższy: ${nearestShop}, ${when}.` : `Najbliższy wygasa ${when}.`;
  return {
    title: "Kupony kaucyjne niedługo wygasną",
    body: `${vouchers} na ${money} ${verb} w ciągu ${windowDays} dni. ${next}`,
  };
}

module.exports = { listChangedText, depositReminderText, SUPPORTED_LANGUAGES };
