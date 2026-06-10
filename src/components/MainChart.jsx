import { useEffect, useRef } from 'react';

export default function MainChart({ sim, tick, i18n }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) draw(ref.current, sim, i18n);
  });

  return (
    <figure className="chart-block">
      <div className="chart-wrap main">
        <canvas ref={ref} />
      </div>
    </figure>
  );
}

const INK = '#1c1812';
const SOFT = '#8a8170';
const RULE = 'rgba(28,24,18,0.12)';

function draw(canvas, sim, i18n) {
  const { t, fmtCompact, fmtMoneyCompact, currencySymbol } = i18n;
  const wrap = canvas.parentElement;
  const W = wrap.clientWidth;
  const H = wrap.clientHeight;
  if (W === 0 || H === 0) return;
  const dpr = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const M = { l: 70, r: 132, t: 26, b: 30 };
  const pw = W - M.l - M.r;
  const ph = H - M.t - M.b;
  const N = sim.params.totalSpins;
  const S = sim.spin;
  const players = sim.players;

  // min/max aggregation per pixel column, one pass over the data
  const cols = Math.max(1, Math.floor(pw));
  const agg = players.map(() => ({
    mins: new Float64Array(cols).fill(Infinity),
    maxs: new Float64Array(cols).fill(-Infinity),
  }));
  for (let i = 1; i <= S; i++) {
    const c = Math.min(cols - 1, Math.floor((i / N) * cols));
    for (let j = 0; j < players.length; j++) {
      const v = players[j].house[i];
      const a = agg[j];
      if (v < a.mins[c]) a.mins[c] = v;
      if (v > a.maxs[c]) a.maxs[c] = v;
    }
  }

  let maxAbs = sim.params.baseBet * 8;
  for (const a of agg) {
    for (let c = 0; c < cols; c++) {
      if (a.maxs[c] === -Infinity) continue;
      const v = Math.max(Math.abs(a.maxs[c]), Math.abs(a.mins[c]));
      if (v > maxAbs) maxAbs = v;
    }
  }
  const m = maxAbs * 1.12;
  const x = (i) => M.l + (i / N) * pw;
  const y = (v) => M.t + ph / 2 - (v / m) * (ph / 2);

  ctx.fillStyle = 'rgba(169,50,38,0.05)';
  ctx.fillRect(M.l, M.t, pw, ph / 2);
  ctx.fillStyle = 'rgba(52,105,63,0.055)';
  ctx.fillRect(M.l, M.t + ph / 2, pw, ph / 2);

  try {
    ctx.letterSpacing = '0.14em';
  } catch {
    /* older browsers */
  }
  ctx.font = '600 10px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(169,50,38,0.62)';
  ctx.fillText(t('chart.houseWins'), M.l + 10, M.t + 16);
  ctx.fillStyle = 'rgba(52,105,63,0.7)';
  ctx.fillText(t('chart.playerWins'), M.l + 10, M.t + ph - 9);
  try {
    ctx.letterSpacing = '0em';
  } catch {
    /* ignore */
  }

  ctx.font = '11px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  for (const f of [0.25, 0.5, 0.75, 1]) {
    const gx = M.l + pw * f;
    ctx.strokeStyle = RULE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(gx, M.t);
    ctx.lineTo(gx, M.t + ph);
    ctx.stroke();
    ctx.fillStyle = SOFT;
    ctx.fillText(fmtCompact(N * f), gx, M.t + ph + 18);
  }
  ctx.fillText('0', M.l, M.t + ph + 18);

  ctx.textAlign = 'right';
  for (const v of [m * 0.94, m * 0.5, -m * 0.5, -m * 0.94]) {
    ctx.fillStyle = SOFT;
    ctx.fillText(fmtMoneyCompact(v), M.l - 8, y(v) + 4);
  }

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(M.l, y(0));
  ctx.lineTo(M.l + pw, y(0));
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.fillText(currencySymbol + '0', M.l - 8, y(0) + 4);

  // theoretical expectation for the flat bettor
  if (S > 0 && sim.honestEdge > 0) {
    const exp = sim.honestEdge * sim.params.baseBet * S;
    ctx.strokeStyle = 'rgba(28,24,18,0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x(0), y(0));
    ctx.lineTo(x(S), y(exp));
    ctx.stroke();
    ctx.setLineDash([]);
    if (S > N * 0.12) {
      ctx.font = 'italic 11px Fraunces, serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(28,24,18,0.5)';
      ctx.fillText(
        t('chart.expected'),
        x(S * 0.55) + 6,
        y(sim.honestEdge * sim.params.baseBet * S * 0.55) - 7,
      );
    }
  }

  for (let j = 0; j < players.length; j++) {
    const a = agg[j];
    ctx.strokeStyle = players[j].def.color;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    let started = false;
    for (let c = 0; c < cols; c++) {
      if (a.maxs[c] === -Infinity) continue;
      const cx = M.l + c + 0.5;
      if (!started) {
        ctx.moveTo(cx, y(a.maxs[c]));
        started = true;
      } else {
        ctx.lineTo(cx, y(a.maxs[c]));
      }
      ctx.lineTo(cx, y(a.mins[c]));
    }
    ctx.stroke();
  }

  // A player can bust and rebuy many times; decimate the markers so a
  // bust-prone strategy does not flood the chart.
  ctx.font = 'italic 11px Fraunces, serif';
  ctx.textAlign = 'left';
  for (const pl of players) {
    const bs = pl.bustSpins;
    if (bs.length === 0) continue;
    const stride = Math.max(1, Math.ceil(bs.length / 40));
    for (let k = 0; k < bs.length; k += stride) {
      const px = x(bs[k]);
      const py = y(pl.house[bs[k]]);
      ctx.strokeStyle = pl.def.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px - 4, py - 4);
      ctx.lineTo(px + 4, py + 4);
      ctx.moveTo(px + 4, py - 4);
      ctx.lineTo(px - 4, py + 4);
      ctx.stroke();
      if (k === 0) {
        ctx.fillStyle = pl.def.color;
        ctx.fillText(t('chart.bust'), px + 7, py - 6);
      }
    }
  }

  // end-of-line labels with collision nudging
  if (S > 0 && players.length > 0) {
    const labels = players
      .map((pl) => ({ pl, ly: y(pl.house[S]) }))
      .sort((a, b) => a.ly - b.ly);
    for (let j = 1; j < labels.length; j++) {
      if (labels[j].ly < labels[j - 1].ly + 14) labels[j].ly = labels[j - 1].ly + 14;
    }
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    for (const { pl, ly } of labels) {
      const ex = x(S);
      ctx.strokeStyle = pl.def.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ex + 2, y(pl.house[S]));
      ctx.lineTo(M.l + pw + 6, ly);
      ctx.stroke();
      ctx.fillStyle = pl.def.color;
      ctx.fillText(t(`strategy.${pl.def.id}.name`), M.l + pw + 9, ly + 4);
    }
  }

  if (S === 0) {
    ctx.font = 'italic 17px Fraunces, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = SOFT;
    ctx.fillText(
      players.length === 0 ? t('chart.select') : t('chart.press'),
      M.l + pw / 2,
      M.t + ph / 2 - 12,
    );
  }
}
