import { fmtPct } from '../format';

const LO = 0.3;
const HI = 0.7;
const pos = (v) => Math.min(100, Math.max(0, ((v - LO) / (HI - LO)) * 100));

export default function Gauge({ sim }) {
  const ref = sim.players.find((p) => p.def.id === 'flat') || sim.players[0];
  if (!ref) {
    return (
      <div className="panel gauge">
        <label>player's real odds</label>
        <p className="empty">select at least one strategy</p>
      </div>
    );
  }

  const base = sim.baseP;
  const eff = ref.effP;
  const delta = (eff - base) * 100;

  return (
    <div className="panel gauge">
      <label>
        player's real odds <span>(ref.: {ref.def.name})</span>
      </label>
      <div className="gauge-bar">
        <div className="gauge-fill" style={{ width: pos(eff) + '%' }} />
        <div className="gauge-mark" style={{ left: pos(base) + '%' }} title="unrigged wheel" />
      </div>
      <div className="gauge-read mono">
        {fmtPct(eff)}
        {Math.abs(delta) > 0.05 && (
          <em className={delta > 0 ? 'up' : 'down'}>
            {' '}
            ({delta > 0 ? '+' : ''}
            {delta.toFixed(1)} pp vs. fair)
          </em>
        )}
      </div>
    </div>
  );
}
