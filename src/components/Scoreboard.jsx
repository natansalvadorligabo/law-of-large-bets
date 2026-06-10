export default function Scoreboard({ sim, i18n }) {
  const { t: tr, fmtInt, fmtMoney, fmtPct } = i18n;
  const t = sim.totals();
  const winPct = t.bets ? t.wins / t.bets : 0;
  const lossPct = t.bets ? t.losses / t.bets : 0;

  return (
    <div className="scoreboard">
      <div className="stat">
        <label>{tr('score.rounds')}</label>
        <strong>{fmtInt(t.spins)}</strong>
        <span>{tr('score.scheduled', { n: fmtInt(sim.params.totalSpins) })}</span>
      </div>
      <div className="stat">
        <label>{tr('score.won')}</label>
        <strong>{fmtInt(t.wins)}</strong>
        <span>{t.bets ? tr('score.ofAll', { p: fmtPct(winPct) }) : '—'}</span>
      </div>
      <div className="stat">
        <label>{tr('score.lost')}</label>
        <strong>{fmtInt(t.losses)}</strong>
        <span>{t.bets ? tr('score.ofAll', { p: fmtPct(lossPct) }) : '—'}</span>
      </div>
      <div className="stat">
        <label>{tr('score.profit')}</label>
        <strong className={t.profit >= 0 ? 'pos-house' : 'neg-house'}>{fmtMoney(t.profit)}</strong>
        <span>{tr('score.across')}</span>
      </div>
    </div>
  );
}
