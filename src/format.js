const intFmt = new Intl.NumberFormat('en-US');
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const usdCents = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

export const fmtInt = (v) => intFmt.format(Math.round(v));
export const fmtMoney = (v) => (Math.abs(v) >= 1000 ? usd.format(v) : usdCents.format(v));
export const fmtCompact = (v) => compact.format(v);
export const fmtPct = (v, d = 1) =>
  (v * 100).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';
