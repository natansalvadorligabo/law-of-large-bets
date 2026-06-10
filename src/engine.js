export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const BLACK = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35];

const FIB = [1, 1];
while (FIB.length < 60) FIB.push(FIB[FIB.length - 1] + FIB[FIB.length - 2]);

export const STRATEGIES = [
  {
    id: 'flat',
    name: 'Flat bet',
    color: '#2b5d8a',
    desc: 'Always bets the base amount, no matter what.',
  },
  {
    id: 'martingale',
    name: 'Martingale',
    color: '#a93226',
    desc: 'Doubles the bet after every loss; returns to base after a win.',
  },
  {
    id: 'fibonacci',
    name: 'Fibonacci',
    color: '#b07d2b',
    desc: 'Steps forward in the sequence on a loss, two steps back on a win.',
  },
  {
    id: 'dalembert',
    name: "D'Alembert",
    color: '#34693f',
    desc: 'Adds one unit to the bet on a loss, subtracts one on a win.',
  },
  {
    id: 'percent',
    name: '% of bankroll',
    color: '#6b4a8c',
    desc: 'Always bets 5% of the current bankroll, recalculated every spin.',
  },
];

// All strategies share the same random number u per spin: with rigging at 0%,
// every strategy faces exactly the same outcomes.
export class Simulation {
  constructor(params) {
    this.params = { ...params };
    this.rng = mulberry32(params.seed);
    this.spin = 0;
    this.recent = [];
    this.players = STRATEGIES.filter((s) => params.active.includes(s.id)).map((def) => ({
      def,
      bankroll: params.bankroll,
      houseProfit: 0,
      staked: 0,
      wins: 0,
      losses: 0,
      lossStreak: 0,
      maxLossStreak: 0,
      fibIdx: 0,
      unitLevel: 0,
      lastBet: 0,
      effP: 18 / (36 + params.zeros),
      ruinedAt: -1,
      house: new Float64Array(params.totalSpins + 1),
      edge: new Float64Array(params.totalSpins + 1),
    }));
  }

  get baseP() {
    return 18 / (36 + this.params.zeros);
  }

  get honestEdge() {
    return this.params.zeros / (36 + this.params.zeros);
  }

  get done() {
    return this.spin >= this.params.totalSpins;
  }

  // "Bait + squeeze" rigging: consecutive losses raise the player's odds;
  // a player in profit has their odds lowered.
  effectiveP(pl) {
    const t = this.params.intensity;
    let p = this.baseP;
    if (t > 0) {
      p += t * 0.02 * Math.min(pl.lossStreak, 8);
      if (pl.houseProfit < 0) p -= t * 0.05;
      p = Math.min(0.68, Math.max(0.05, p));
    }
    return p;
  }

  betFor(pl) {
    const base = this.params.baseBet;
    switch (pl.def.id) {
      case 'flat':
        return base;
      case 'martingale':
        return base * Math.pow(2, Math.min(pl.lossStreak, 30));
      case 'fibonacci':
        return base * FIB[Math.min(pl.fibIdx, 45)];
      case 'dalembert':
        return base * (1 + pl.unitLevel);
      case 'percent':
        return pl.bankroll > 0 ? Math.max(1, pl.bankroll * 0.05) : base;
      default:
        return base;
    }
  }

  step(n) {
    const P = this.params;
    n = Math.min(n, P.totalSpins - this.spin);
    for (let k = 0; k < n; k++) {
      const u = this.rng();
      const i = ++this.spin;

      const pockets = 36 + P.zeros;
      const slot = Math.min(pockets - 1, Math.floor(u * pockets));
      this.recent.push(
        slot < 18
          ? { n: RED[slot], c: 'red' }
          : slot < 36
            ? { n: BLACK[slot - 18], c: 'black' }
            : { n: 0, c: 'green' },
      );
      if (this.recent.length > 40) this.recent.shift();

      for (const pl of this.players) {
        if (pl.ruinedAt >= 0) {
          pl.house[i] = pl.houseProfit;
          pl.edge[i] = pl.staked > 0 ? pl.houseProfit / pl.staked : 0;
          continue;
        }
        const p = this.effectiveP(pl);
        pl.effP = p;
        let bet = this.betFor(pl);
        if (!P.infiniteCredit) bet = Math.min(bet, pl.bankroll);
        const win = u < p;
        pl.lastBet = bet;
        pl.staked += bet;
        if (win) {
          pl.bankroll += bet;
          pl.houseProfit -= bet;
          pl.wins++;
          pl.lossStreak = 0;
          pl.fibIdx = Math.max(0, pl.fibIdx - 2);
          pl.unitLevel = Math.max(0, pl.unitLevel - 1);
        } else {
          pl.bankroll -= bet;
          pl.houseProfit += bet;
          pl.losses++;
          pl.lossStreak++;
          if (pl.lossStreak > pl.maxLossStreak) pl.maxLossStreak = pl.lossStreak;
          pl.fibIdx++;
          pl.unitLevel++;
        }
        if (!P.infiniteCredit && pl.bankroll < 1) {
          pl.ruinedAt = i;
          pl.bankroll = Math.max(0, pl.bankroll);
        }
        pl.house[i] = pl.houseProfit;
        pl.edge[i] = pl.staked > 0 ? pl.houseProfit / pl.staked : 0;
      }
    }
    return n;
  }

  totals() {
    let wins = 0;
    let losses = 0;
    let profit = 0;
    for (const pl of this.players) {
      wins += pl.wins;
      losses += pl.losses;
      profit += pl.houseProfit;
    }
    return { wins, losses, bets: wins + losses, profit, spins: this.spin };
  }
}
