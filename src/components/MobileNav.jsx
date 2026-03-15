import { FiBarChart2, FiGrid, FiList, FiPieChart } from 'react-icons/fi'

const navItems = [
  {
    id: 'overview',
    label: 'Overview',
    icon: <FiGrid size={18} />,
  },
  {
    id: 'budgets',
    label: 'Budgets',
    icon: <FiPieChart size={18} />,
  },
  {
    id: 'transactions',
    label: 'Transactions',
    icon: <FiList size={18} />,
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: <FiBarChart2 size={18} />,
  },
]

export default function MobileNav({ activeSection, onNavigate }) {
  return (
    <nav className="mobile-nav">
      {navItems.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          className={`mobile-nav-item${activeSection === id ? ' active' : ''}`}
          onClick={() => onNavigate(id)}
        >
          {icon}
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}
