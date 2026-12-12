// Local prices. Each tier is a one-time product in Dodo Payments (tax included in the price);
// the visitor's country, as the host reports it, picks the tier.
const TIERS = {
  BRL: { id: 'pdt_0NtwahgiCtNpg2FyEAgVf', currency: 'BRL', amount: 49 },
  USD19: { id: 'pdt_0NtwalErHdFi1WZRJXICn', currency: 'USD', amount: 19 },
  USD12: { id: 'pdt_0NtwalIu6uGK2e9jCJi2r', currency: 'USD', amount: 12 },
  USD9: { id: 'pdt_0NtwalN91NbGBK7BXhHJu', currency: 'USD', amount: 9 },
  EUR: { id: 'pdt_0NtwalRfIcONFHmOsy5AD', currency: 'EUR', amount: 19 },
  GBP: { id: 'pdt_0NtwalVvjOqDPsV80QUVi', currency: 'GBP', amount: 16 },
  CAD: { id: 'pdt_0Ntwala01kCQkeP64mXCW', currency: 'CAD', amount: 25 },
  AUD: { id: 'pdt_0NtwalesDklAXobe53hX8', currency: 'AUD', amount: 29 },
  NZD: { id: 'pdt_0NtwalilzwPmiNQPA8eq1', currency: 'NZD', amount: 32 },
  CHF: { id: 'pdt_0NtwalmWeHf3GJ7LYSWhP', currency: 'CHF', amount: 17 },
  SEK: { id: 'pdt_0NtwalqXwvo1FFbfORdB8', currency: 'SEK', amount: 199 },
  NOK: { id: 'pdt_0NtwaluNxJXpSwWZqfEqn', currency: 'NOK', amount: 199 },
  DKK: { id: 'pdt_0NtwalyHiCI9sT3ct2Lnm', currency: 'DKK', amount: 129 },
  PLN: { id: 'pdt_0Ntwam2IFYnC2CJCp7JON', currency: 'PLN', amount: 69 },
  CZK: { id: 'pdt_0Ntwam6HHdLkQssLQoJbv', currency: 'CZK', amount: 399 },
  HUF: { id: 'pdt_0NtwamAPN7etHLIl6u3Bw', currency: 'HUF', amount: 5990 },
  JPY: { id: 'pdt_0NtwamEYzwyLI23BwuQm2', currency: 'JPY', amount: 2800 },
  KRW: { id: 'pdt_0NtwamISje4N1pIFM5Ceq', currency: 'KRW', amount: 25000 },
  SGD: { id: 'pdt_0NtwamMMUKEhNwAtdly8o', currency: 'SGD', amount: 25 },
  HKD: { id: 'pdt_0NtwamQLWSu2irXihqGSq', currency: 'HKD', amount: 149 },
  TWD: { id: 'pdt_0NtwamURNrerMC8ETqzyX', currency: 'TWD', amount: 590 },
  INR: { id: 'pdt_0NtwamYoZiNr7FN1WyQqX', currency: 'INR', amount: 799 },
  MXN: { id: 'pdt_0NtwamcrOzVmPrGGi6ysH', currency: 'MXN', amount: 249 },
  ZAR: { id: 'pdt_0NtwamhJARwsN2LjqAGhR', currency: 'ZAR', amount: 249 },
  ILS: { id: 'pdt_0Ntwaml8MaIZQAyOko9jX', currency: 'ILS', amount: 65 },
  THB: { id: 'pdt_0Ntwamoq2PKmmvS6SD6zu', currency: 'THB', amount: 449 },
  CNY: { id: 'pdt_0NtwamstcWPAexaXhiyec', currency: 'CNY', amount: 99 },
  PEN: { id: 'pdt_0NtwamwnNrh36EgMjdcyb', currency: 'PEN', amount: 49 },
};
const EURO = 'AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK';
const MAP = {
  BRL: 'BR', EUR: EURO, CAD: 'CA', AUD: 'AU', NZD: 'NZ', CHF: 'CH LI', SEK: 'SE', NOK: 'NO', DKK: 'DK',
  PLN: 'PL', CZK: 'CZ', HUF: 'HU', JPY: 'JP', KRW: 'KR', SGD: 'SG', HKD: 'HK', TWD: 'TW', INR: 'IN', MXN: 'MX',
  ZAR: 'ZA', ILS: 'IL', THB: 'TH', CNY: 'CN', PEN: 'PE',
  USD12: 'AR CL UY PY BO EC CR PA DO GT SV HN CO TR MY RO BG RS UA GE AM KZ MA TN JO',
  USD9: 'ID PH VN EG NG PK BD LK NP KE GH TZ UG ET DZ UZ KH',
};
const BY_COUNTRY = {};
for (const [tier, list] of Object.entries(MAP)) if (TIERS[tier]) for (const c of list.split(' ')) BY_COUNTRY[c] = tier;

// PayPal settles only in these currencies; other countries pay the USD 19 price there.
const PAYPAL_CUR = new Set('AUD BRL CAD CHF CZK DKK EUR GBP HKD HUF ILS JPY MXN NOK NZD PLN SEK SGD THB TWD USD'.split(' '));
const NO_DECIMALS = new Set(['HUF', 'JPY', 'TWD', 'KRW']);

// Promo codes, as CODE:percent or CODE:percent:once, comma separated. "once" makes the code
// work for a single certificate; a 100% code must be "once". COUPONS in the environment replaces the list.
const COUPONS = {};
for (const part of (process.env.COUPONS || '10OFF:10,LOREN:100:once').split(',')) {
  const [code, pct, once] = part.trim().toUpperCase().split(':');
  const ok = /^[A-Z0-9]{3,20}$/.test(code || '') && +pct > 0 && (+pct < 100 || (+pct === 100 && once === 'ONCE'));
  if (ok) COUPONS[code] = { percent: +pct, once: once === 'ONCE' };
}
/** What a promo code gives: its stored spelling, the percent off (0 when unknown) and whether it works only once. */
function coupon(code) {
  const c = String(code || '').trim().toUpperCase();
  return COUPONS[c] ? { code: c, ...COUPONS[c] } : { code: '', percent: 0, once: false };
}

/** The price for a visitor from this two-letter country code (USD 19 when unknown), less a promo percent. */
function priceFor(country, provider, percent = 0) {
  let t = TIERS[BY_COUNTRY[String(country || '').toUpperCase()] || 'USD19'];
  if (provider === 'paypal' && !PAYPAL_CUR.has(t.currency)) t = TIERS.USD19;
  if (provider === 'mp') t = TIERS.BRL;   // Mercado Pago (Brazil) settles in reais only
  const whole = NO_DECIMALS.has(t.currency);
  const amount = percent ? (whole ? Math.round(t.amount * (100 - percent) / 100) : Math.round(t.amount * (100 - percent)) / 100) : t.amount;
  return { productId: t.id, currency: t.currency, amount, full: t.amount, value: whole ? String(amount) : amount.toFixed(2) };
}
module.exports = { priceFor, coupon, TIERS };
