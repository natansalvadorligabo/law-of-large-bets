import { describe, expect, it } from 'vitest';
import { STRATEGIES } from '../src/engine';
import { LANGS, makeI18n, MESSAGES } from '../src/i18n';

describe('message catalogs', () => {
  it('has the same keys in every language', () => {
    const en = Object.keys(MESSAGES.en).sort();
    const pt = Object.keys(MESSAGES.pt).sort();
    expect(pt).toEqual(en);
  });

  it('has a name and description for every strategy in every language', () => {
    for (const lang of LANGS.map((l) => l.id)) {
      for (const s of STRATEGIES) {
        expect(MESSAGES[lang][`strategy.${s.id}.name`]).toBeTruthy();
        expect(MESSAGES[lang][`strategy.${s.id}.desc`]).toBeTruthy();
      }
    }
  });

  it('leaves no unfilled placeholders without a matching variable', () => {
    const i18n = makeI18n('en');
    expect(i18n.t('toolbar.progress', { a: '1', b: '100' })).toBe('spin 1 of 100');
  });
});

describe('makeI18n', () => {
  it('translates by language and interpolates variables', () => {
    expect(makeI18n('en').t('score.scheduled', { n: '500' })).toBe('of 500 scheduled');
    expect(makeI18n('pt').t('score.scheduled', { n: '500' })).toBe('de 500 previstos');
  });

  it('returns the key itself when no message exists', () => {
    expect(makeI18n('en').t('nope.missing')).toBe('nope.missing');
  });

  it('falls back to en for unknown languages and bundles locale formatters', () => {
    const i18n = makeI18n('xx');
    expect(i18n.t('toolbar.restart')).toBe('restart');
    expect(makeI18n('pt').fmtInt(1000)).toBe('1.000');
    expect(makeI18n('en').fmtInt(1000)).toBe('1,000');
  });
});
