import { STRATEGIES } from '../engine';

const SPIN_CHIPS = [1000, 10000, 50000, 100000];
const MAX_SPINS = 200000;

const clampSpins = (v) => Math.min(MAX_SPINS, Math.max(100, Math.round(v || 100)));

export default function Sidebar({ params, setParams, i18n }) {
  const { t, fmtPct, fmtCompact, currencySymbol } = i18n;
  const set = (patch) => setParams((p) => ({ ...p, ...patch }));
  const edge = params.zeros / (36 + params.zeros);

  return (
    <aside className="sidebar">
      <section className="no-rule">
        <h2>{t('sb.simulation')}</h2>
        <div className="field">
          <label>{t('sb.spins')}</label>
          <input
            type="number"
            min="100"
            max={MAX_SPINS}
            step="100"
            value={params.totalSpins}
            onChange={(e) =>
              set({ totalSpins: Math.min(MAX_SPINS, Math.max(1, Math.round(+e.target.value || 1))) })
            }
            onBlur={(e) => set({ totalSpins: clampSpins(+e.target.value) })}
          />
          <div className="presets chips">
            {SPIN_CHIPS.map((n) => (
              <button
                key={n}
                disabled={params.totalSpins >= MAX_SPINS}
                onClick={() => set({ totalSpins: clampSpins(params.totalSpins + n) })}
              >
                +{fmtCompact(n)}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>{t('sb.bankroll', { c: currencySymbol })}</label>
          <input
            type="number"
            min="100"
            step="100"
            value={params.bankroll}
            onChange={(e) => set({ bankroll: Math.max(100, +e.target.value || 100) })}
          />
        </div>
        <div className="field">
          <label>{t('sb.baseBet', { c: currencySymbol })}</label>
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
        <h2>{t('sb.wheel')}</h2>
        <div className="field">
          <label>
            {t('sb.zeros')} <b className="mono">{params.zeros}</b>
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
            {params.zeros === 0 ? t('sb.fair') : t('sb.edge', { p: fmtPct(edge, 2) })}
          </p>
        </div>
        <div className="field">
          <label>
            {t('sb.rig')} <b className="mono">{Math.round(params.intensity * 100)}%</b>
          </label>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={params.intensity * 100}
            onChange={(e) => set({ intensity: +e.target.value / 100 })}
          />
          <p className="hint">{t('sb.rigHint')}</p>
        </div>
      </section>

      <section>
        <h2>{t('sb.player')}</h2>
        <div className="field">
          <label>{t('sb.credit')}</label>
          <div className="presets">
            <button
              className={!params.infiniteCredit ? 'on' : ''}
              onClick={() => set({ infiniteCredit: false })}
            >
              {t('sb.limited')}
            </button>
            <button
              className={params.infiniteCredit ? 'on' : ''}
              onClick={() => set({ infiniteCredit: true })}
            >
              {t('sb.infinite')}
            </button>
          </div>
          <p className="hint">
            {params.infiniteCredit ? t('sb.creditInfinite') : t('sb.creditLimited')}
          </p>
        </div>
        <div className="field">
          <label>{t('sb.strategies')}</label>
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
                    <i style={{ background: s.color }} /> {t(`strategy.${s.id}.name`)}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <p className="note">{t('sb.note')}</p>
    </aside>
  );
}
