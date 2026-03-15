import { FiBriefcase, FiCoffee, FiMapPin, FiMusic, FiShoppingBag } from 'react-icons/fi'

const formatAmount = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(Number(value || 0))

const formatShortDate = (dateValue) => {
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return '--'

  const now = new Date()
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()

  if (isToday) return 'Today'

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

const toneByCategory = {
  food: 'var(--cream2)',
  groceries: 'var(--peach-l)',
  income: 'var(--sage-l)',
  entertainment: 'var(--lav-l)',
  transport: 'var(--sky-l)',
}

const iconByCategory = {
  food: <FiCoffee size={16} />,
  groceries: <FiShoppingBag size={16} />,
  income: <FiBriefcase size={16} />,
  entertainment: <FiMusic size={16} />,
  transport: <FiMapPin size={16} />,
}

const getCategoryKey = (category) => (category || '').toLowerCase()

export default function RecentTransactions({ transactions = [] }) {
  return (
    <div className="panel">
      <div className="panel-hd">
        <span className="panel-title">Recent transactions</span>
        <span className="panel-link">See all</span>
      </div>

      {!transactions.length ? (
        <div className="list-copy">No transactions yet.</div>
      ) : (
        transactions.map(({ id, title, category, amount, kind, date }) => {
          const categoryKey = getCategoryKey(category)
          const bg = toneByCategory[categoryKey] || 'var(--cream2)'
          const icon = iconByCategory[categoryKey] || <FiShoppingBag size={16} />
          const signedAmount = `${kind === 'income' ? '+' : '−'}${formatAmount(amount)}`

          return (
            <div key={id} className="tx-item">
              <div className="tx-icon" style={{ background: bg }}>
                {icon}
              </div>
              <div className="tx-info">
                <div className="tx-name">{title}</div>
                <div className="tx-cat">{category || 'Uncategorized'}</div>
              </div>
              <div className="tx-right">
                <div className={`tx-amt ${kind === 'income' ? 'pos' : 'neg'}`}>{signedAmount}</div>
                <div className="tx-date">{formatShortDate(date)}</div>
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}
