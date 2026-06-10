import { useEffect, useMemo, useRef, useState } from 'react';
import { Simulation, STRATEGIES } from './engine';
import { LANGS, makeI18n } from './i18n';
import { FlagBR, FlagUS } from './components/Flags';
import Sidebar from './components/Sidebar';
import Scoreboard from './components/Scoreboard';
import SpinRibbon from './components/SpinRibbon';
import Gauge from './components/Gauge';
import MainChart from './components/MainChart';
import ConvergenceChart from './components/ConvergenceChart';
import StrategyCards from './components/StrategyCards';

const SPEEDS = [5, 20, 60, 200, 1000, 5000, Infinity];

const FLAGS = { en: FlagUS, pt: FlagBR };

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
  const [lang, setLang] = useState(() => localStorage.getItem('lolb-lang') || 'en');
  const [params, setParams] = useState(DEFAULTS);
  const [speedIdx, setSpeedIdx] = useState(2);
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);
  const simRef = useRef(null);

  const i18n = useMemo(() => makeI18n(lang), [lang]);
  const { t, fmtInt } = i18n;

  useEffect(() => {
    localStorage.setItem('lolb-lang', lang);
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  }, [lang]);

  if (!simRef.current) simRef.current = makeSim(params);

  function reset() {
    simRef.current = makeSim(params);
    setRunning(false);
    setTick((x) => x + 1);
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
      const sp = SPEEDS[speedIdx];
      let steps;
      if (sp === Infinity) {
        steps = 80000;
      } else {
        acc += dt * sp;
        steps = Math.floor(acc);
        acc -= steps;
      }
      if (steps > 0) sim.step(steps);
      setTick((x) => x + 1);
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
    const onResize = () => setTick((x) => x + 1);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const sim = simRef.current;
  const speed = SPEEDS[speedIdx];
  const speedLabel =
    speed === Infinity ? t('toolbar.turbo') : t('toolbar.spinsPerSec', { n: fmtInt(speed) });

  return (
    <div className="app">
      <div className="layout">
        <Sidebar params={params} setParams={setParams} i18n={i18n} />

        <main>
          <div className="toolbar">
            <button
              className="btn primary"
              onClick={() => (sim.done ? reset() : setRunning((r) => !r))}
            >
              {sim.done ? t('toolbar.new') : running ? t('toolbar.pause') : t('toolbar.spin')}
            </button>
            <button className="btn" onClick={reset}>
              {t('toolbar.restart')}
            </button>
            <div className="speed">
              <label>{t('toolbar.speed')}</label>
              <input
                type="range"
                min="0"
                max={SPEEDS.length - 1}
                step="1"
                value={speedIdx}
                onChange={(e) => setSpeedIdx(+e.target.value)}
              />
              <span className="mono">{speedLabel}</span>
            </div>
            <div className="progress mono">
              {t('toolbar.progress', { a: fmtInt(sim.spin), b: fmtInt(sim.params.totalSpins) })}
            </div>
            <div className="lang">
              {LANGS.map((l) => {
                const Flag = FLAGS[l.id];
                return (
                  <button
                    key={l.id}
                    className={lang === l.id ? 'on' : ''}
                    title={l.title}
                    onClick={() => setLang(l.id)}
                  >
                    <Flag /> {l.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Scoreboard sim={sim} tick={tick} i18n={i18n} />

          <div className="live-row">
            <SpinRibbon sim={sim} tick={tick} i18n={i18n} />
            <Gauge sim={sim} tick={tick} i18n={i18n} />
          </div>

          <MainChart sim={sim} tick={tick} i18n={i18n} />
          <StrategyCards sim={sim} tick={tick} i18n={i18n} />

          <section className="lln">
            <h2>{t('lln.title')}</h2>
            <p>{t('lln.body')}</p>
            <ConvergenceChart sim={sim} tick={tick} i18n={i18n} />
          </section>

          <footer>{t('footer')}</footer>
        </main>
      </div>
    </div>
  );
}
