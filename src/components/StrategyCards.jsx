export default function StrategyCards({ sim, i18n }) {
  const { t, fmtInt, fmtMoney, fmtPct } = i18n;
  if (sim.players.length === 0) return null;

  return (
    <div className="cards">
      {sim.players.map((pl) => {
        const profit = -pl.houseProfit;
        const bets = pl.wins + pl.losses;
        return (
          <article key={pl.def.id} className="card" style={{ '--c': pl.def.color }}>
            <header>
              <h3>{t(`strategy.${pl.def.id}.name`)}</h3>
              {pl.busts > 0 && (
                <span className="badge">{t('card.busts', { n: fmtInt(pl.busts) })}</span>
              )}
            </header>
            <p className="desc">{t(`strategy.${pl.def.id}.desc`)}</p>
            <dl>
              <div>
                <dt>{t('card.bankroll')}</dt>
                <dd className="mono">{fmtMoney(pl.bankroll)}</dd>
              </div>
              <div>
                <dt>{t('card.lastBet')}</dt>
                <dd className="mono">{fmtMoney(pl.lastBet)}</dd>
              </div>
              <div>
                <dt>{t('card.result')}</dt>
                <dd className={`mono ${profit >= 0 ? 'good' : 'bad'}`}>
                  {profit > 0 ? '+' : ''}
                  {fmtMoney(profit)}
                </dd>
              </div>
              <div>
                <dt>{t('card.wins')}</dt>
                <dd className="mono">
                  {fmtInt(pl.wins)} {bets ? `(${fmtPct(pl.wins / bets)})` : ''}
                </dd>
              </div>
              <div>
                <dt>{t('card.losses')}</dt>
                <dd className="mono">
                  {fmtInt(pl.losses)} {bets ? `(${fmtPct(pl.losses / bets)})` : ''}
                </dd>
              </div>
              <div>
                <dt>{t('card.streak')}</dt>
                <dd className="mono">{t('card.streakVal', { n: pl.maxLossStreak })}</dd>
              </div>
              <div>
                <dt>{t('card.odds')}</dt>
                <dd className="mono">{fmtPct(pl.effP)}</dd>
              </div>
            </dl>
          </article>
        );
      })}
    </div>
  );
}
