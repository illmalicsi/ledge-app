import { FiFilm, FiShoppingBag, FiTruck } from 'react-icons/fi'

const fallbackStats = [
  { label: 'No category data', value: '$0.00', badge: '--', badgeType: 'up', iconKey: 'shopping' },
  { label: 'No category data', value: '$0.00', badge: '--', badgeType: 'up', iconKey: 'transport' },
  { label: 'No category data', value: '$0.00', badge: '--', badgeType: 'up', iconKey: 'entertainment' },
]

const iconMap = {
  shopping: { icon: <FiShoppingBag size={16} />, bg: 'var(--peach-l)' },
  transport: { icon: <FiTruck size={16} />, bg: 'var(--sky-l)' },
  entertainment: { icon: <FiFilm size={16} />, bg: 'var(--lav-l)' },
}

export default function StatsRow({ stats = [] }) {
  const rows = (stats.length ? stats : fallbackStats).slice(0, 3)

  return (
    <div className="stats-row">
      {rows.map(({ iconKey, badge, badgeType, value, label }, index) => {
        const { icon, bg } =
          iconMap[iconKey] || Object.values(iconMap)[index % Object.values(iconMap).length]

        return (
        <div key={`${label}-${index}`} className="stat-card">
          <div className="stat-top">
            <div className="stat-icon" style={{ background: bg }}>
              {icon}
            </div>
            <span className={`badge ${badgeType}`}>{badge}</span>
          </div>
          <div className="stat-val">{value}</div>
          <div className="stat-lbl">{label}</div>
        </div>
        )
      })}
    </div>
  )
}
