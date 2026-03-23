import { FiCreditCard, FiGrid, FiList, FiPieChart, FiUser } from 'react-icons/fi'

const navItems = [
  {
    id: 'overview',
    label: 'Home',
    icon: <FiGrid size={18} />,
  },
  {
    id: 'budgets',
    label: 'Budget',
    icon: <FiPieChart size={18} />,
  },
  {
    id: 'transactions',
    label: 'Txns',
    icon: <FiList size={18} />,
  },
  {
    id: 'cards',
    label: 'Accounts',
    icon: <FiCreditCard size={18} />,
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: <FiUser size={18} />,
  },
]

export default function MobileNav({ activeSection, onNavigate, onProfileTap, profileOpen = false }) {
  const handleNavTap = (sectionId) => {
    if (sectionId === 'profile') {
      onProfileTap?.()
      return
    }

    onNavigate(sectionId)
  }

  return (
    <nav className="mobile-nav">
      {navItems.map(({ id, label, icon }) => {
        const isActive = id === 'profile' ? profileOpen : activeSection === id

        return (
          <button
            key={id}
            type="button"
            className={`mobile-nav-item${isActive ? ' active' : ''}`}
            onClick={() => handleNavTap(id)}
          >
            {icon}
            <span>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
