const LO = 0.3;
const HI = 0.7;
const pos = (v) => Math.min(100, Math.max(0, ((v - LO) / (HI - LO)) * 100));

export default function Gauge({ sim, i18n }) {
  const { t, fmtPct, fmtFixed } = i18n;
  const ref = sim.players.find((p) => p.def.id === 'flat') || sim.players[0];
  if (!ref) {
    return (
      <div className="panel gauge">
        <label>{t('gauge.label')}</label>
        <p className="empty">{t('gauge.empty')}</p>
      </div>
    );
  }

  const base = sim.baseP;
  const eff = ref.effP;
  const delta = (eff - base) * 100;

  return (
    <div className="panel gauge">
      <label>
        {t('gauge.label')} <span>({t('gauge.ref', { name: t(`strategy.${ref.def.id}.name`) })})</span>
      </label>
      <div className="gauge-bar">
        <div className="gauge-fill" style={{ width: pos(eff) + '%' }} />
        <div className="gauge-mark" style={{ left: pos(base) + '%' }} title={t('gauge.mark')} />
      </div>
      <div className="gauge-read mono">
        {fmtPct(eff)}
        {Math.abs(delta) > 0.05 && (
          <em className={delta > 0 ? 'up' : 'down'}>
            {' '}
            ({t('gauge.vsFair', { d: (delta > 0 ? '+' : '') + fmtFixed(delta, 1) })})
          </em>
        )}
      </div>
    </div>
  );
}
