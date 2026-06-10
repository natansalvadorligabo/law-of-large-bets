import { useEffect, useRef } from 'react';
import { fmtCompact, fmtPct } from '../format';

export default function ConvergenceChart({ sim, tick }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) draw(ref.current, sim);
  });

  return (
    <figure className="chart-block">
      <figcaption>
        <b>Fig. 2 — The convergence.</b> The casino's average profit per dollar wagered
        (logarithmic spin scale). Early chaos surrenders to the mathematical edge.
      </figcaption>
      <div className="chart-wrap conv">
        <canvas ref={ref} />
      </div>
    </figure>
  );
}

const SOFT = '#8a8170';
const RULE = 'rgba(28,24,18,0.12)';
const X0 = 10; // the running average is only plotted from spin 10 onward

function draw(canvas, sim) {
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

  const M = { l: 64, r: 150, t: 22, b: 30 };
  const pw = W - M.l - M.r;
  const ph = H - M.t - M.b;
  const N = sim.params.totalSpins;
  const S = sim.spin;
  const players = sim.players;
  const logSpan = Math.log10(N) - 1; // from spin 10 to N

  const cols = Math.max(1, Math.floor(pw));
  const agg = players.map(() => ({
    mins: new Float64Array(cols).fill(Infinity),
    maxs: new Float64Array(cols).fill(-Infinity),
  }));
  let dataAbs = 0;
  for (let i = X0; i <= S; i++) {
    const c = Math.min(cols - 1, Math.max(0, Math.floor(((Math.log10(i) - 1) / logSpan) * cols)));
    for (let j = 0; j < players.length; j++) {
      const v = players[j].edge[i];
      const a = agg[j];
      if (v < a.mins[c]) a.mins[c] = v;
      if (v > a.maxs[c]) a.maxs[c] = v;
      const av = Math.abs(v);
      if (av > dataAbs) dataAbs = av;
    }
  }

  const m = Math.max(0.05, Math.min(0.6, dataAbs * 1.15));
  const x = (i) => M.l + ((Math.log10(i) - 1) / logSpan) * pw;
  const y = (v) => {
    const clamped = Math.max(-m, Math.min(m, v));
    return M.t + ph / 2 - (clamped / m) * (ph / 2);
  };

  ctx.font = '11px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  const ticks = [10, 100, 1000, 10000, 100000].filter((t) => t <= N);
  if (!ticks.includes(N)) ticks.push(N);
  for (const t of ticks) {
    const gx = x(t);
    ctx.strokeStyle = RULE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(gx, M.t);
    ctx.lineTo(gx, M.t + ph);
    ctx.stroke();
    ctx.fillStyle = SOFT;
    ctx.fillText(fmtCompact(t), gx, M.t + ph + 18);
  }

  ctx.textAlign = 'right';
  for (const v of [m * 0.9, -m * 0.9]) {
    ctx.fillStyle = SOFT;
    ctx.fillText(fmtPct(v, 0), M.l - 8, y(v) + 4);
  }

  ctx.strokeStyle = 'rgba(28,24,18,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(M.l, y(0));
  ctx.lineTo(M.l + pw, y(0));
  ctx.stroke();
  ctx.fillStyle = SOFT;
  ctx.fillText('0%', M.l - 8, y(0) + 4);

  const edge = sim.honestEdge;
  ctx.strokeStyle = '#a93226';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(M.l, y(edge));
  ctx.lineTo(M.l + pw, y(edge));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '600 10px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#a93226';
  ctx.fillText(`theoretical edge ${fmtPct(edge, 2)}`, M.l + pw + 8, y(edge) + 3);

  for (let j = 0; j < players.length; j++) {
    const a = agg[j];
    ctx.strokeStyle = players[j].def.color;
    ctx.lineWidth = 1.4;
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

  ctx.font = 'italic 13px Fraunces, serif';
  ctx.fillStyle = SOFT;
  ctx.textAlign = 'left';
  ctx.fillText('in the short run, anything seems possible', M.l + 10, M.t + 18);
  ctx.textAlign = 'right';
  ctx.fillText('in the long run, the average obeys the house', M.l + pw - 10, M.t + ph - 10);

  if (S < X0) {
    ctx.font = 'italic 15px Fraunces, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = SOFT;
    ctx.fillText('the average appears after spin 10', M.l + pw / 2, M.t + ph / 2 - 20);
  }
}
