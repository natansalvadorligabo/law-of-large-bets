import { fmtInt, fmtMoney, fmtPct } from '../format';

export default function StrategyCards({ sim }) {
  if (sim.players.length === 0) return null;

  return (
    <div className="cards">
      {sim.players.map((pl) => {
        const profit = -pl.houseProfit;
        const bets = pl.wins + pl.losses;
        return (
          <article
            key={pl.def.id}
            className={`card ${pl.ruinedAt >= 0 ? 'busted' : ''}`}
            style={{ '--c': pl.def.color }}
          >
            <header>
              <h3>{pl.def.name}</h3>
              {pl.ruinedAt >= 0 && <span className="badge">bust · spin {fmtInt(pl.ruinedAt)}</span>}
            </header>
            <p className="desc">{pl.def.desc}</p>
            <dl>
              <div>
                <dt>bankroll</dt>
                <dd className="mono">{fmtMoney(pl.bankroll)}</dd>
              </div>
              <div>
                <dt>last bet</dt>
                <dd className="mono">{fmtMoney(pl.lastBet)}</dd>
              </div>
              <div>
                <dt>result</dt>
                <dd className={`mono ${profit >= 0 ? 'good' : 'bad'}`}>
                  {profit > 0 ? '+' : ''}
                  {fmtMoney(profit)}
                </dd>
              </div>
              <div>
                <dt>wins</dt>
                <dd className="mono">
                  {fmtInt(pl.wins)} {bets ? `(${fmtPct(pl.wins / bets)})` : ''}
                </dd>
              </div>
              <div>
                <dt>losses</dt>
                <dd className="mono">
                  {fmtInt(pl.losses)} {bets ? `(${fmtPct(pl.losses / bets)})` : ''}
                </dd>
              </div>
              <div>
                <dt>worst streak</dt>
                <dd className="mono">{pl.maxLossStreak} losses</dd>
              </div>
              <div>
                <dt>current odds</dt>
                <dd className="mono">{fmtPct(pl.effP)}</dd>
              </div>
            </dl>
          </article>
        );
      })}
    </div>
  );
}
