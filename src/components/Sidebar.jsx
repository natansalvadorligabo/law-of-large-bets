import { STRATEGIES } from '../engine';
import { fmtPct } from '../format';

const SPIN_PRESETS = [1000, 10000, 50000, 200000];

export default function Sidebar({ params, setParams }) {
  const set = (patch) => setParams((p) => ({ ...p, ...patch }));
  const edge = params.zeros / (36 + params.zeros);

  return (
    <aside className="sidebar">
      <section>
        <h2>The simulation</h2>
        <div className="field">
          <label>number of spins</label>
          <div className="presets">
            {SPIN_PRESETS.map((n) => (
              <button
                key={n}
                className={params.totalSpins === n ? 'on' : ''}
                onClick={() => set({ totalSpins: n })}
              >
                {n / 1000}k
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>starting bankroll ($)</label>
          <input
            type="number"
            min="100"
            step="100"
            value={params.bankroll}
            onChange={(e) => set({ bankroll: Math.max(100, +e.target.value || 100) })}
          />
        </div>
        <div className="field">
          <label>base bet ($)</label>
          <input
            type="number"
            min="1"
            step="1"
            value={params.baseBet}
            onChange={(e) => set({ baseBet: Math.max(1, +e.target.value || 1) })}
          />
        </div>
      </section>

      <section>
        <h2>The wheel</h2>
        <div className="field">
          <label>
            house zeros <b className="mono">{params.zeros}</b>
          </label>
          <input
            type="range"
            min="0"
            max="4"
            step="1"
            value={params.zeros}
            onChange={(e) => set({ zeros: +e.target.value })}
          />
          <p className="hint">
            {params.zeros === 0
              ? 'fair wheel: house edge of 0%'
              : `house edge: ${fmtPct(edge, 2)} per bet`}
          </p>
        </div>
        <div className="field">
          <label>
            addiction rigging <b className="mono">{Math.round(params.intensity * 100)}%</b>
          </label>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={params.intensity * 100}
            onChange={(e) => set({ intensity: +e.target.value / 100 })}
          />
          <p className="hint">
            Above 0%, the house secretly raises the odds of whoever is losing (the <em>bait</em>)
            and lowers the odds of whoever is in profit (the <em>squeeze</em>).
          </p>
        </div>
      </section>

      <section>
        <h2>The player</h2>
        <div className="field">
          <label>credit</label>
          <div className="presets">
            <button
              className={!params.infiniteCredit ? 'on' : ''}
              onClick={() => set({ infiniteCredit: false })}
            >
              limited
            </button>
            <button
              className={params.infiniteCredit ? 'on' : ''}
              onClick={() => set({ infiniteCredit: true })}
            >
              infinite
            </button>
          </div>
          <p className="hint">
            {params.infiniteCredit
              ? 'The bankroll can go negative: the player "borrows" without limit.'
              : 'Out of money, the player goes bust and stops betting.'}
          </p>
        </div>
        <div className="field">
          <label>strategies at the table</label>
          <ul className="strategies">
            {STRATEGIES.map((s) => {
              const on = params.active.includes(s.id);
              return (
                <li key={s.id}>
                  <button
                    className={on ? 'on' : ''}
                    onClick={() =>
                      set({
                        active: on
                          ? params.active.filter((id) => id !== s.id)
                          : [...params.active, s.id],
                      })
                    }
                  >
                    <i style={{ background: s.color }} /> {s.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <p className="note">
        Changing spins, bankroll, bet, credit or strategies restarts the simulation. Zeros and
        rigging apply instantly, mid-game.
      </p>
    </aside>
  );
}
