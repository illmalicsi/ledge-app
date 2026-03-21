const formatMoney = (value) =>
  new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 2,
  }).format(Number(value || 0))

export default function BudgetProgress({ budgets = [] }) {
  return (
    <div className="panel">
      <div className="panel-hd">
        <span className="panel-title">Budget progress</span>
        <span className="panel-link">See all</span>
      </div>

      {!budgets.length ? (
        <div className="list-copy">No budgets found yet.</div>
      ) : (
        budgets.map(({ name, color, spent, total, pct }) => (
          <div key={name} className="b-item">
            <div className="b-meta">
              <span className="b-name">
                <span className="b-dot" style={{ background: color }}></span>
                {name}
              </span>
              <span className="b-amounts">
                <strong>{formatMoney(spent)}</strong> / {formatMoney(total)}
              </span>
            </div>
            <div className="b-track">
              <div className="b-fill" style={{ background: color, width: `${pct}%` }}></div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
