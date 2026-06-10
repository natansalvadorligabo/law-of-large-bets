import { fmtInt, fmtMoney, fmtPct } from '../format';

export default function Scoreboard({ sim }) {
  const t = sim.totals();
  const winPct = t.bets ? t.wins / t.bets : 0;
  const lossPct = t.bets ? t.losses / t.bets : 0;

  return (
    <div className="scoreboard">
      <div className="stat">
        <label>rounds (spins)</label>
        <strong>{fmtInt(t.spins)}</strong>
        <span>of {fmtInt(sim.params.totalSpins)} scheduled</span>
      </div>
      <div className="stat">
        <label>bets won</label>
        <strong>{fmtInt(t.wins)}</strong>
        <span>{t.bets ? fmtPct(winPct) + ' of all bets' : '—'}</span>
      </div>
      <div className="stat">
        <label>bets lost</label>
        <strong>{fmtInt(t.losses)}</strong>
        <span>{t.bets ? fmtPct(lossPct) + ' of all bets' : '—'}</span>
      </div>
      <div className="stat">
        <label>casino profit</label>
        <strong className={t.profit >= 0 ? 'pos-house' : 'neg-house'}>{fmtMoney(t.profit)}</strong>
        <span>across all strategies</span>
      </div>
    </div>
  );
}
