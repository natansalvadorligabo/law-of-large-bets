export default function SpinRibbon({ sim, i18n }) {
  const items = sim.recent.slice(-22);

  return (
    <div className="panel ribbon">
      <label>{i18n.t('ribbon.label')}</label>
      <div className="pockets">
        {items.length === 0 && <span className="empty">{i18n.t('ribbon.empty')}</span>}
        {items.map((o, idx) => (
          <span key={sim.spin - items.length + idx} className={`pocket ${o.c}`}>
            {o.n}
          </span>
        ))}
      </div>
    </div>
  );
}
