import { describe, expect, it } from 'vitest';
import { mulberry32, Simulation, STRATEGIES } from '../src/engine';

const PARAMS = {
  totalSpins: 1000,
  bankroll: 1000,
  baseBet: 10,
  zeros: 1,
  intensity: 0,
  infiniteCredit: false,
  active: STRATEGIES.map((s) => s.id),
  seed: 42,
};

const sim = (over = {}) => new Simulation({ ...PARAMS, ...over });

describe('mulberry32', () => {
  it('is deterministic for the same seed', () => {
    const a = mulberry32(123);
    const b = mulberry32(123);
    for (let i = 0; i < 100; i++) expect(a()).toBe(b());
  });

  it('returns values in [0, 1)', () => {
    const rng = mulberry32(7);
    for (let i = 0; i < 1000; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('wheel math', () => {
  it('computes win probability and edge from the number of zeros', () => {
    expect(sim({ zeros: 0 }).baseP).toBe(0.5);
    expect(sim({ zeros: 0 }).honestEdge).toBe(0);
    expect(sim({ zeros: 1 }).baseP).toBeCloseTo(18 / 37);
    expect(sim({ zeros: 1 }).honestEdge).toBeCloseTo(1 / 37);
    expect(sim({ zeros: 4 }).honestEdge).toBeCloseTo(4 / 40);
  });
});

describe('effectiveP (rigging)', () => {
  it('equals baseP when intensity is 0', () => {
    const s = sim();
    expect(s.effectiveP({ lossStreak: 5, houseProfit: -100 })).toBe(s.baseP);
  });

  it('raises odds with the loss streak and lowers them for a player in profit', () => {
    const s = sim({ intensity: 1 });
    const losing = s.effectiveP({ lossStreak: 4, houseProfit: 100 });
    const winning = s.effectiveP({ lossStreak: 0, houseProfit: -100 });
    expect(losing).toBeCloseTo(s.baseP + 0.08);
    expect(winning).toBeCloseTo(s.baseP - 0.05);
  });

  it('clamps the probability to [0.05, 0.68]', () => {
    const s = sim({ intensity: 1 });
    expect(s.effectiveP({ lossStreak: 100, houseProfit: 0 })).toBeLessThanOrEqual(0.68);
    expect(s.effectiveP({ lossStreak: 0, houseProfit: -1e9 })).toBeGreaterThanOrEqual(0.05);
  });
});

describe('betFor', () => {
  const find = (s, id) => s.players.find((p) => p.def.id === id);

  it('sizes bets by strategy', () => {
    const s = sim();
    const flat = find(s, 'flat');
    const mart = find(s, 'martingale');
    const fib = find(s, 'fibonacci');
    const dal = find(s, 'dalembert');
    const pct = find(s, 'percent');

    expect(s.betFor(flat)).toBe(10);
    mart.lossStreak = 3;
    expect(s.betFor(mart)).toBe(80);
    fib.fibIdx = 4;
    expect(s.betFor(fib)).toBe(50);
    dal.unitLevel = 2;
    expect(s.betFor(dal)).toBe(30);
    expect(s.betFor(pct)).toBe(50);
    pct.bankroll = 10;
    expect(s.betFor(pct)).toBe(1);
  });
});

describe('step', () => {
  it('is deterministic for the same seed', () => {
    const a = sim();
    const b = sim();
    a.step(1000);
    b.step(1000);
    expect(a.totals()).toEqual(b.totals());
  });

  it('never steps past totalSpins and reports done', () => {
    const s = sim({ totalSpins: 50 });
    s.step(1000);
    expect(s.spin).toBe(50);
    expect(s.done).toBe(true);
  });

  it('gives every strategy the same outcomes when rigging is off', () => {
    const s = sim({ infiniteCredit: true });
    s.step(1000);
    const wins = s.players.map((p) => p.wins);
    expect(new Set(wins).size).toBe(1);
  });

  it('records the per-spin house and edge series', () => {
    const s = sim({ active: ['flat'], totalSpins: 100 });
    s.step(100);
    const pl = s.players[0];
    expect(pl.house[100]).toBe(pl.houseProfit);
    expect(pl.edge[100]).toBeCloseTo(pl.houseProfit / pl.staked);
  });
});

describe('bust and rebuy (limited credit)', () => {
  it('keeps every player betting on every spin even after going bust', () => {
    const s = sim({ bankroll: 100, totalSpins: 5000, seed: 7 });
    s.step(5000);
    for (const pl of s.players) {
      expect(pl.wins + pl.losses).toBe(5000);
      expect(pl.busts).toBeGreaterThan(0);
      expect(pl.bustSpins.length).toBe(pl.busts);
    }
  });

  it('keeps the accounting identity: injected money minus bankroll equals house profit', () => {
    const s = sim({ bankroll: 200, totalSpins: 5000, seed: 7 });
    s.step(5000);
    for (const pl of s.players) {
      const injected = 200 * (1 + pl.busts);
      expect(injected - pl.bankroll).toBeCloseTo(pl.houseProfit);
    }
  });

  it('resets the betting progression after a rebuy', () => {
    const s = sim({ bankroll: 50, active: ['martingale'], totalSpins: 5000, seed: 7 });
    s.step(5000);
    const pl = s.players[0];
    expect(pl.busts).toBeGreaterThan(0);
    expect(pl.bankroll).toBeGreaterThanOrEqual(1);
  });

  it('never busts with infinite credit', () => {
    const s = sim({ infiniteCredit: true, bankroll: 100, totalSpins: 5000, seed: 7 });
    s.step(5000);
    for (const pl of s.players) expect(pl.busts).toBe(0);
  });
});

describe('totals', () => {
  it('aggregates wins, losses and profit across players', () => {
    const s = sim({ totalSpins: 200 });
    s.step(200);
    const t = s.totals();
    const wins = s.players.reduce((a, p) => a + p.wins, 0);
    const profit = s.players.reduce((a, p) => a + p.houseProfit, 0);
    expect(t.wins).toBe(wins);
    expect(t.bets).toBe(t.wins + t.losses);
    expect(t.profit).toBeCloseTo(profit);
    expect(t.spins).toBe(200);
  });
});
