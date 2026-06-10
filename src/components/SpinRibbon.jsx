export default function SpinRibbon({ sim }) {
  const items = sim.recent.slice(-22);

  return (
    <div className="panel ribbon">
      <label>last spins</label>
      <div className="pockets">
        {items.length === 0 && <span className="empty">the wheel hasn't spun yet</span>}
        {items.map((o, idx) => (
          <span key={sim.spin - items.length + idx} className={`pocket ${o.c}`}>
            {o.n}
          </span>
        ))}
      </div>
    </div>
  );
}
