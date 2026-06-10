import { useEffect, useRef, useState } from 'react';
import { Simulation, STRATEGIES } from './engine';
import { fmtInt } from './format';
import Sidebar from './components/Sidebar';
import Scoreboard from './components/Scoreboard';
import SpinRibbon from './components/SpinRibbon';
import Gauge from './components/Gauge';
import MainChart from './components/MainChart';
import ConvergenceChart from './components/ConvergenceChart';
import StrategyCards from './components/StrategyCards';

const SPEEDS = [
  { label: '5 spins/s', v: 5 },
  { label: '20 spins/s', v: 20 },
  { label: '60 spins/s', v: 60 },
  { label: '200 spins/s', v: 200 },
  { label: '1,000 spins/s', v: 1000 },
  { label: '5,000 spins/s', v: 5000 },
  { label: 'turbo', v: Infinity },
];

const DEFAULTS = {
  totalSpins: 10000,
  bankroll: 1000,
  baseBet: 10,
  zeros: 1,
  intensity: 0,
  infiniteCredit: false,
  active: STRATEGIES.map((s) => s.id),
};

const makeSim = (p) => new Simulation({ ...p, seed: (Math.random() * 2 ** 32) >>> 0 });

export default function App() {
  const [params, setParams] = useState(DEFAULTS);
  const [speedIdx, setSpeedIdx] = useState(2);
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);
  const simRef = useRef(null);

  if (!simRef.current) simRef.current = makeSim(params);

  function reset() {
    simRef.current = makeSim(params);
    setRunning(false);
    setTick((t) => t + 1);
  }

  // Structural parameters restart the simulation from scratch.
  const structKey = [
    params.totalSpins,
    params.bankroll,
    params.baseBet,
    params.infiniteCredit,
    params.active.join(','),
  ].join('|');
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    reset();
  }, [structKey]);

  // Zeros and rigging apply immediately, mid-game.
  useEffect(() => {
    const sim = simRef.current;
    if (sim) {
      sim.params.intensity = params.intensity;
      sim.params.zeros = params.zeros;
    }
  }, [params.intensity, params.zeros]);

  useEffect(() => {
    if (!running) return;
    let raf;
    let last = performance.now();
    let acc = 0;
    const loop = (now) => {
      const sim = simRef.current;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const sp = SPEEDS[speedIdx].v;
      let steps;
      if (sp === Infinity) {
        steps = 80000;
      } else {
        acc += dt * sp;
        steps = Math.floor(acc);
        acc -= steps;
      }
      if (steps > 0) sim.step(steps);
      setTick((t) => t + 1);
      if (sim.done) {
        setRunning(false);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, speedIdx]);

  useEffect(() => {
    const onResize = () => setTick((t) => t + 1);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const sim = simRef.current;

  return (
    <div className="app">
      <header className="masthead">
        <p className="kicker">An interactive simulation of betting &amp; statistics</p>
        <h1>
          The house <em>always</em> wins
        </h1>
        <p className="dek">
          Spin a roulette wheel thousands of times, test the most famous betting strategies, and
          watch the law of large numbers turn an edge of a few percent into inevitable profit for
          the casino — especially when the house rigs the odds to keep players hooked.
        </p>
      </header>

      <div className="layout">
        <Sidebar params={params} setParams={setParams} />

        <main>
          <div className="toolbar">
            <button
              className="btn primary"
              onClick={() => (sim.done ? reset() : setRunning((r) => !r))}
            >
              {sim.done ? '↺ new simulation' : running ? '❚❚ pause' : '▶ spin'}
            </button>
            <button className="btn" onClick={reset}>
              restart
            </button>
            <div className="speed">
              <label>speed</label>
              <input
                type="range"
                min="0"
                max={SPEEDS.length - 1}
                step="1"
                value={speedIdx}
                onChange={(e) => setSpeedIdx(+e.target.value)}
              />
              <span className="mono">{SPEEDS[speedIdx].label}</span>
            </div>
            <div className="progress mono">
              spin {fmtInt(sim.spin)} of {fmtInt(sim.params.totalSpins)}
            </div>
          </div>

          <Scoreboard sim={sim} tick={tick} />

          <div className="live-row">
            <SpinRibbon sim={sim} tick={tick} />
            <Gauge sim={sim} tick={tick} />
          </div>

          <MainChart sim={sim} tick={tick} />
          <StrategyCards sim={sim} tick={tick} />

          <section className="lln">
            <h2>The law of large numbers</h2>
            <p>
              Each individual bet is unpredictable — and that is exactly what keeps the player in
              the chair. But the average has no imagination: as the spins pile up, the casino's
              profit per dollar wagered abandons chaos and converges, unhurried and without
              exception, to the mathematical edge built into the wheel. Chance rules every spin;
              the house rules the sum.
            </p>
            <ConvergenceChart sim={sim} tick={tick} />
          </section>

          <footer>
            An educational simulation. No betting progression beats a negative expectation — in
            the long run, whoever plays against the house funds the house.
          </footer>
        </main>
      </div>
    </div>
  );
}
