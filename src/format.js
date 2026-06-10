const LOCALES = {
  en: { locale: 'en-US', currency: 'USD', symbol: '$' },
  pt: { locale: 'pt-BR', currency: 'BRL', symbol: 'R$' },
};

export function makeFormatters(lang) {
  const { locale, currency, symbol } = LOCALES[lang] || LOCALES.en;
  const intFmt = new Intl.NumberFormat(locale);
  const money = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  });
  const moneyCents = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const compact = new Intl.NumberFormat(locale, {
    notation: 'compact',
    maximumFractionDigits: 1,
  });

  return {
    currencySymbol: symbol,
    fmtInt: (v) => intFmt.format(Math.round(v)),
    fmtMoney: (v) => (Math.abs(v) >= 1000 ? money.format(v) : moneyCents.format(v)),
    fmtCompact: (v) => compact.format(v),
    fmtMoneyCompact: (v) => (v < 0 ? '-' : '') + symbol + compact.format(Math.abs(v)),
    fmtPct: (v, d = 1) =>
      (v * 100).toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d }) +
      '%',
    fmtFixed: (v, d = 1) =>
      v.toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d }),
  };
}
