import { describe, expect, it } from 'vitest';
import { makeFormatters } from '../src/format';

// Intl output uses non-breaking spaces in some locales; normalize for assertions.
const plain = (s) => s.replace(/ | /g, ' ');

describe('en formatters', () => {
  const f = makeFormatters('en');

  it('formats integers, money and percentages in en-US/USD', () => {
    expect(f.fmtInt(12345)).toBe('12,345');
    expect(f.fmtMoney(1500)).toBe('$1,500');
    expect(f.fmtMoney(10)).toBe('$10.00');
    expect(f.fmtPct(0.027, 2)).toBe('2.70%');
    expect(f.fmtCompact(10000)).toBe('10K');
    expect(f.currencySymbol).toBe('$');
  });

  it('formats compact money with a leading sign', () => {
    expect(f.fmtMoneyCompact(1200)).toBe('$1.2K');
    expect(f.fmtMoneyCompact(-1200)).toBe('-$1.2K');
  });
});

describe('pt formatters', () => {
  const f = makeFormatters('pt');

  it('formats integers, money and percentages in pt-BR/BRL', () => {
    expect(f.fmtInt(12345)).toBe('12.345');
    expect(plain(f.fmtMoney(1500))).toBe('R$ 1.500');
    expect(plain(f.fmtMoney(10))).toBe('R$ 10,00');
    expect(f.fmtPct(0.027, 2)).toBe('2,70%');
    expect(f.currencySymbol).toBe('R$');
  });

  it('formats compact money with a leading sign', () => {
    expect(plain(f.fmtMoneyCompact(1200))).toBe('R$1,2 mil');
    expect(plain(f.fmtMoneyCompact(-1200))).toBe('-R$1,2 mil');
  });
});

describe('fallback', () => {
  it('falls back to en for unknown languages', () => {
    expect(makeFormatters('xx').currencySymbol).toBe('$');
  });
});
