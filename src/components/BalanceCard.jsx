const formatMoney = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(Number(value || 0))

export default function BalanceCard({
  totalBalance = 0,
  monthIncome = 0,
  monthSpending = 0,
  monthSaved = 0,
  budgetUsedPct = 0,
  budgetLeft = 0,
}) {
  const stats = [
    { label: 'Income', value: formatMoney(monthIncome), dir: 'up' },
    { label: 'Spending', value: formatMoney(monthSpending), dir: 'dn' },
    { label: 'Saved', value: formatMoney(monthSaved), dir: 'up' },
  ]

  return (
    <div className="balance-card">
      <div className="balance-label">Total balance</div>
      <div className="balance-amount">{formatMoney(totalBalance)}</div>

      <div className="balance-stats">
        {stats.map(({ label, value, dir }) => (
          <div key={label}>
            <div className="bstat-label">{label}</div>
            <div className="bstat-val">
              <span className={`arrow ${dir}`}>{dir === 'up' ? '↑' : '↓'}</span>
              {value}
            </div>
          </div>
        ))}
      </div>

      <div className="prog-meta">
        <span>Budget used</span>
        <span>{budgetUsedPct}% · {formatMoney(budgetLeft)} left</span>
      </div>
      <div className="prog-track">
        <div className="prog-fill" style={{ width: `${Math.min(100, Math.max(0, budgetUsedPct))}%` }}></div>
      </div>
    </div>
  )
}
